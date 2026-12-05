package com.foodrescue.service;

import com.foodrescue.algorithm.AlgorithmModels;
import com.foodrescue.algorithm.GreedyFoodAllocator;
import com.foodrescue.algorithm.IntelligentNgoMatcher;
import com.foodrescue.entity.*;
import com.foodrescue.enums.AllocationStatus;
import com.foodrescue.enums.DonationStatus;
import com.foodrescue.enums.RequestStatus;
import com.foodrescue.repository.*;
import com.foodrescue.repository.NotificationRepository;
import com.foodrescue.repository.CertificateRepository;
import com.foodrescue.repository.ComplaintRepository;
import com.foodrescue.repository.ActivityLogRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class IntelligentAllocationService {

    private final FoodDonationRepository donationRepository;
    private final FoodRequestRepository requestRepository;
    private final FoodAllocationRepository allocationRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final ActivityLogRepository activityLogRepository;
    private final IntelligentNgoMatcher intelligentNgoMatcher;
    private final GreedyFoodAllocator greedyFoodAllocator;
    private final DeliveryService deliveryService;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Preview Intelligent Ranking without committing state
     */
    public List<AlgorithmModels.ScoredNgoMatch> getRankedNgosForDonation(Long donationId) {
        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new IllegalArgumentException("Donation not found"));

        List<FoodRequest> openRequests = requestRepository.findByStatusIn(
                List.of(RequestStatus.OPEN, RequestStatus.PARTIALLY_FULFILLED)
        );

        return intelligentNgoMatcher.rankEligibleNgos(donation, openRequests);
    }

    /**
     * Executes transaction-safe Greedy Multi-NGO Allocation based on Intelligent Scoring
     */
    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public AlgorithmModels.GreedyAllocationResult executeIntelligentAllocation(Long donationId) {
        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new IllegalArgumentException("Donation not found: " + donationId));

        if (donation.getStatus() == DonationStatus.EXPIRED || donation.isExpired()) {
            donation.setStatus(DonationStatus.EXPIRED);
            donationRepository.save(donation);
            throw new IllegalStateException("Cannot allocate expired food donation!");
        }

        if (donation.getRemainingQuantityKg() <= 0.01) {
            throw new IllegalStateException("Donation has already been fully allocated");
        }

        List<FoodRequest> openRequests = requestRepository.findByStatusIn(
                List.of(RequestStatus.OPEN, RequestStatus.PARTIALLY_FULFILLED)
        );

        List<AlgorithmModels.ScoredNgoMatch> rankedMatches = intelligentNgoMatcher.rankEligibleNgos(donation, openRequests);

        if (rankedMatches.isEmpty()) {
            throw new IllegalStateException("No eligible or safe NGO matches found within distribution radius");
        }

        // Run greedy split allocation
        AlgorithmModels.GreedyAllocationResult allocationResult = greedyFoodAllocator.allocate(donation, rankedMatches, openRequests);

        // Persist allocations and update requests & donation
        for (AlgorithmModels.AllocatedShare share : allocationResult.getShares()) {
            User ngo = userRepository.findById(share.getNgoId()).orElse(null);
            FoodRequest req = requestRepository.findById(share.getRequestId()).orElse(null);

            if (ngo == null) continue;

            FoodAllocation allocation = FoodAllocation.builder()
                    .donation(donation)
                    .request(req)
                    .ngo(ngo)
                    .allocatedQuantityKg(share.getQuantityKg())
                    .allocatedMealCount(share.getMealCount())
                    .matchScore(share.getMatchScore())
                    .matchExplanation(share.getReason())
                    .status(AllocationStatus.PENDING_ACCEPTANCE)
                    .build();

            allocationRepository.save(allocation);

            if (req != null) {
                req.setFulfilledQuantityKg(req.getFulfilledQuantityKg() + share.getQuantityKg());
                req.setFulfilledMealCount(req.getFulfilledMealCount() + share.getMealCount());
                if (req.getFulfilledQuantityKg() >= req.getRequiredQuantityKg() - 0.1) {
                    req.setStatus(RequestStatus.FULFILLED);
                } else {
                    req.setStatus(RequestStatus.PARTIALLY_FULFILLED);
                }
                requestRepository.save(req);
            }

            // Notify NGO
            notificationRepository.save(Notification.builder()
                    .user(ngo)
                    .title("New Food Allocation Available!")
                    .message(String.format("You have been matched with %.1fkg of food from '%s'. Please accept or reject.",
                            share.getQuantityKg(), donation.getTitle()))
                    .notificationType("ALLOCATION")
                    .referenceId(allocation.getId())
                    .build());
        }

        // Update donation remaining quantity and state
        donation.setRemainingQuantityKg(allocationResult.getRemainingQuantityKg());
        donation.setRemainingMealCount(allocationResult.getRemainingMealCount());
        if (allocationResult.getRemainingQuantityKg() <= 0.05) {
            donation.setStatus(DonationStatus.ALLOCATED);
        } else {
            donation.setStatus(DonationStatus.MATCHED);
        }
        donationRepository.save(donation);

        activityLogRepository.save(ActivityLog.builder()
                .actorEmail("system.ai")
                .actorRole("INTELLIGENT_ENGINE")
                .action("INTELLIGENT_ALLOCATION")
                .details(String.format("Allocated %.1fkg from donation #%d across %d NGOs",
                        allocationResult.getAllocatedQuantityKg(), donation.getId(), allocationResult.getShares().size()))
                .build());

        try {
            messagingTemplate.convertAndSend("/topic/allocations", allocationResult);
        } catch (Exception ignored) {}

        return allocationResult;
    }

    public List<FoodAllocation> getAllocationsForNgo(User ngo) {
        return allocationRepository.findByNgo(ngo);
    }

    public List<FoodAllocation> getAllAllocations() {
        return allocationRepository.findAll();
    }

    @Transactional
    public FoodAllocation respondToAllocation(Long allocationId, User ngo, boolean accept, String rejectionReason) {
        FoodAllocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new IllegalArgumentException("Allocation not found: " + allocationId));

        if (!allocation.getNgo().getId().equals(ngo.getId())) {
            throw new IllegalArgumentException("Unauthorized to respond to this allocation");
        }

        if (accept) {
            allocation.setStatus(AllocationStatus.ACCEPTED);
            allocation = allocationRepository.save(allocation);
            notificationRepository.save(Notification.builder()
                    .user(allocation.getDonation().getDonor())
                    .title("Allocation Accepted by " + ngo.getOrganizationName())
                    .message("Your donation will be scheduled for volunteer pickup shortly.")
                    .notificationType("ALLOCATION_ACCEPTED")
                    .referenceId(allocation.getId())
                    .build());
            try {
                deliveryService.assignVolunteer(allocation.getId(), null);
                return allocationRepository.findById(allocation.getId()).orElse(allocation);
            } catch (IllegalStateException ignored) {
                return allocation;
            }
        } else {
            allocation.setStatus(AllocationStatus.REJECTED);
            allocation.setRejectionReason(rejectionReason);

            // Return quantity back to donation for reallocation
            FoodDonation donation = allocation.getDonation();
            donation.setRemainingQuantityKg(donation.getRemainingQuantityKg() + allocation.getAllocatedQuantityKg());
            donation.setRemainingMealCount(donation.getRemainingMealCount() + allocation.getAllocatedMealCount());
            donation.setStatus(DonationStatus.AVAILABLE);
            donationRepository.save(donation);

            if (allocation.getRequest() != null) {
                FoodRequest req = allocation.getRequest();
                req.setFulfilledQuantityKg(Math.max(0, req.getFulfilledQuantityKg() - allocation.getAllocatedQuantityKg()));
                req.setStatus(RequestStatus.OPEN);
                requestRepository.save(req);
            }
        }

        return allocationRepository.save(allocation);
    }
}
