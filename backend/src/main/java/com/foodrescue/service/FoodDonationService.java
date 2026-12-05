package com.foodrescue.service;
import com.foodrescue.repository.NotificationRepository;
import com.foodrescue.repository.CertificateRepository;
import com.foodrescue.repository.ComplaintRepository;
import com.foodrescue.repository.ActivityLogRepository;


import com.foodrescue.algorithm.ExpiryPriorityManager;
import com.foodrescue.dto.DonationAndRequestDtos;
import com.foodrescue.entity.ActivityLog;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.Notification;
import com.foodrescue.entity.User;
import com.foodrescue.enums.DonationStatus;

import com.foodrescue.repository.FoodDonationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodDonationService {

    private final FoodDonationRepository donationRepository;
    private final ExpiryPriorityManager expiryPriorityManager;
    private final NotificationRepository notificationRepository;
    private final ActivityLogRepository activityLogRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public FoodDonation createDonation(User donor, DonationAndRequestDtos.CreateDonationRequest request) {
        if (request.getSafeConsumptionDeadline().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Safe consumption deadline must be in the future");
        }

        double lat = request.getPickupLatitude() != null ? request.getPickupLatitude() :
                (donor.getLatitude() != null ? donor.getLatitude() : 13.0827);
        double lng = request.getPickupLongitude() != null ? request.getPickupLongitude() :
                (donor.getLongitude() != null ? donor.getLongitude() : 80.2707);

        FoodDonation donation = FoodDonation.builder()
                .donor(donor)
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .totalQuantityKg(request.getTotalQuantityKg())
                .remainingQuantityKg(request.getTotalQuantityKg())
                .estimatedMealCount(request.getEstimatedMealCount())
                .remainingMealCount(request.getEstimatedMealCount())
                .isVegetarian(request.getIsVegetarian())
                .allergenInfo(request.getAllergenInfo())
                .safetyChecklistCompleted(request.getSafetyChecklistCompleted())
                .storageRequirement(request.getStorageRequirement() != null ? request.getStorageRequirement() : "AMBIENT")
                .imageUrl(request.getImageUrl() != null ? request.getImageUrl() : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500")
                .pickupAddress(request.getPickupAddress())
                .pickupLatitude(lat)
                .pickupLongitude(lng)
                .preparedAt(request.getPreparedAt() != null ? request.getPreparedAt() : LocalDateTime.now())
                .safeConsumptionDeadline(request.getSafeConsumptionDeadline())
                .status(DonationStatus.AVAILABLE)
                .build();

        donation = donationRepository.save(donation);

        // Notify donor and system
        notificationRepository.save(Notification.builder()
                .user(donor)
                .title("Donation Published Successfully")
                .message("Your donation '" + donation.getTitle() + "' of " + donation.getTotalQuantityKg() + "kg is live.")
                .notificationType("DONATION_CREATED")
                .referenceId(donation.getId())
                .build());

        activityLogRepository.save(ActivityLog.builder()
                .actorEmail(donor.getEmail())
                .actorRole(donor.getRole().name())
                .action("CREATE_DONATION")
                .details("Created donation id=" + donation.getId() + " (" + donation.getTotalQuantityKg() + "kg)")
                .build());

        try {
            messagingTemplate.convertAndSend("/topic/donations", donation);
        } catch (Exception ignored) {}

        return donation;
    }

    public List<FoodDonation> getDonationsByDonor(User donor) {
        return donationRepository.findByDonor(donor);
    }

    public List<FoodDonation> getAvailableDonations() {
        return expiryPriorityManager.prioritizeByUrgency(
                donationRepository.findByStatus(DonationStatus.AVAILABLE)
        );
    }

    public List<FoodDonation> getAllDonations() {
        return donationRepository.findAll();
    }

    public FoodDonation getDonationById(Long id) {
        return donationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Donation not found with id: " + id));
    }

    @Transactional
    public FoodDonation updateDonation(Long id, User donor, DonationAndRequestDtos.CreateDonationRequest request) {
        FoodDonation donation = getDonationById(id);
        if (!donation.getDonor().getId().equals(donor.getId()) && !donor.getRole().name().equals("ROLE_ADMIN")) {
            throw new IllegalArgumentException("Unauthorized to update this donation");
        }
        if (donation.getStatus() != DonationStatus.AVAILABLE && donation.getStatus() != DonationStatus.MATCHED) {
            throw new IllegalStateException("Only AVAILABLE or MATCHED donations can be edited");
        }
        if (request.getSafeConsumptionDeadline().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Safe consumption deadline must be in the future");
        }

        double allocatedAlready = Math.max(0.0, donation.getTotalQuantityKg() - donation.getRemainingQuantityKg());
        int allocatedMealsAlready = Math.max(0, donation.getEstimatedMealCount() - donation.getRemainingMealCount());

        donation.setTitle(request.getTitle());
        if (request.getDescription() != null) donation.setDescription(request.getDescription());
        donation.setCategory(request.getCategory());
        donation.setTotalQuantityKg(request.getTotalQuantityKg());
        donation.setRemainingQuantityKg(Math.max(0.0, request.getTotalQuantityKg() - allocatedAlready));
        donation.setEstimatedMealCount(request.getEstimatedMealCount());
        donation.setRemainingMealCount(Math.max(0, request.getEstimatedMealCount() - allocatedMealsAlready));
        donation.setIsVegetarian(request.getIsVegetarian());
        if (request.getAllergenInfo() != null) donation.setAllergenInfo(request.getAllergenInfo());
        if (request.getStorageRequirement() != null) donation.setStorageRequirement(request.getStorageRequirement());
        donation.setPickupAddress(request.getPickupAddress());
        if (request.getPickupLatitude() != null) donation.setPickupLatitude(request.getPickupLatitude());
        if (request.getPickupLongitude() != null) donation.setPickupLongitude(request.getPickupLongitude());
        donation.setSafeConsumptionDeadline(request.getSafeConsumptionDeadline());

        donation = donationRepository.save(donation);

        activityLogRepository.save(ActivityLog.builder()
                .actorEmail(donor.getEmail())
                .actorRole(donor.getRole().name())
                .action("UPDATE_DONATION")
                .details("Updated donation id=" + donation.getId() + " (" + donation.getTotalQuantityKg() + "kg)")
                .build());

        return donation;
    }

    @Transactional
    public FoodDonation cancelDonation(Long id, User donor) {
        FoodDonation donation = getDonationById(id);
        if (!donation.getDonor().getId().equals(donor.getId()) && !donor.getRole().name().equals("ROLE_ADMIN")) {
            throw new IllegalArgumentException("Unauthorized to cancel this donation");
        }
        if (donation.getStatus() == DonationStatus.DELIVERED || donation.getStatus() == DonationStatus.IN_TRANSIT) {
            throw new IllegalStateException("Cannot cancel donation once in transit or delivered");
        }
        donation.setStatus(DonationStatus.CANCELLED);
        return donationRepository.save(donation);
    }

    /**
     * Automatic food expiry countdown cleaner: checks every 60 seconds
     */
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void checkAndExpireDonations() {
        LocalDateTime now = LocalDateTime.now();
        List<FoodDonation> available = donationRepository.findByStatus(DonationStatus.AVAILABLE);
        for (FoodDonation d : available) {
            if (d.getSafeConsumptionDeadline() != null && now.isAfter(d.getSafeConsumptionDeadline())) {
                d.setStatus(DonationStatus.EXPIRED);
                donationRepository.save(d);

                notificationRepository.save(Notification.builder()
                        .user(d.getDonor())
                        .title("Food Expiry Notice")
                        .message("Your donation '" + d.getTitle() + "' reached its safe consumption deadline and was safely marked EXPIRED.")
                        .notificationType("EXPIRY_ALERT")
                        .referenceId(d.getId())
                        .build());
            }
        }
    }
}