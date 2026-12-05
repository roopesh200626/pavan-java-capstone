package com.foodrescue.service;

import com.foodrescue.algorithm.DijkstraRouteOptimizer;
import com.foodrescue.entity.*;
import com.foodrescue.enums.AllocationStatus;
import com.foodrescue.enums.DeliveryStatus;
import com.foodrescue.enums.DonationStatus;
import com.foodrescue.enums.RoleName;
import com.foodrescue.repository.*;
import com.foodrescue.repository.NotificationRepository;
import com.foodrescue.repository.CertificateRepository;
import com.foodrescue.repository.ComplaintRepository;
import com.foodrescue.repository.ActivityLogRepository;

import com.foodrescue.util.DistanceCalculator;
import com.foodrescue.util.QrAndOtpUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DeliveryService {

    private final DeliveryAssignmentRepository deliveryRepository;
    private final FoodAllocationRepository allocationRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final CertificateRepository certificateRepository;
    private final ActivityLogRepository activityLogRepository;
    private final DijkstraRouteOptimizer dijkstraRouteOptimizer;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public DeliveryAssignment assignVolunteer(Long allocationId, Long volunteerId) {
        FoodAllocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new IllegalArgumentException("Allocation not found: " + allocationId));

        User volunteer;
        if (volunteerId != null) {
            volunteer = userRepository.findById(volunteerId)
                    .orElseThrow(() -> new IllegalArgumentException("Volunteer not found: " + volunteerId));
        } else {
            // Find nearest available volunteer automatically
            volunteer = findNearestAvailableVolunteer(
                    allocation.getDonation().getPickupLatitude(),
                    allocation.getDonation().getPickupLongitude()
            );
            if (volunteer == null) {
                throw new IllegalStateException("No active volunteers currently available nearby");
            }
        }

        double pickupLat = allocation.getDonation().getPickupLatitude();
        double pickupLng = allocation.getDonation().getPickupLongitude();
        double destLat = allocation.getRequest() != null ? allocation.getRequest().getDeliveryLatitude() : allocation.getNgo().getLatitude();
        double destLng = allocation.getRequest() != null ? allocation.getRequest().getDeliveryLongitude() : allocation.getNgo().getLongitude();

        double distKm = DistanceCalculator.haversine(pickupLat, pickupLng, destLat, destLng);
        int estMins = DistanceCalculator.estimateDurationMinutes(distKm);

        String pickupOtp = QrAndOtpUtil.generate6DigitOtp();
        String deliveryOtp = QrAndOtpUtil.generate6DigitOtp();
        String qrContent = String.format("RESCUE-DELIVERY:%d-OTP:%s", allocation.getId(), deliveryOtp);
        String qrBase64 = QrAndOtpUtil.generateQrCodeBase64(qrContent, 250, 250);

        DeliveryAssignment assignment = DeliveryAssignment.builder()
                .allocation(allocation)
                .volunteer(volunteer)
                .status(DeliveryStatus.ASSIGNED)
                .pickupOtp(pickupOtp)
                .deliveryOtp(deliveryOtp)
                .qrCodeData(qrBase64)
                .pickupLatitude(pickupLat)
                .pickupLongitude(pickupLng)
                .destinationLatitude(destLat)
                .destinationLongitude(destLng)
                .currentLatitude(pickupLat)
                .currentLongitude(pickupLng)
                .estimatedDistanceKm(distKm)
                .estimatedDurationMinutes(estMins)
                .build();

        assignment = deliveryRepository.save(assignment);

        allocation.setStatus(AllocationStatus.VOLUNTEER_ASSIGNED);
        allocationRepository.save(allocation);

        // Notify volunteer
        notificationRepository.save(Notification.builder()
                .user(volunteer)
                .title("New Delivery Assignment")
                .message(String.format("Assignment for %.1fkg pickup at %s", 
                        allocation.getAllocatedQuantityKg(), allocation.getDonation().getPickupAddress()))
                .notificationType("DELIVERY_ASSIGNED")
                .referenceId(assignment.getId())
                .build());

        return assignment;
    }

    private User findNearestAvailableVolunteer(double lat, double lng) {
        List<User> volunteers = userRepository.findByRoleAndActiveTrue(RoleName.ROLE_VOLUNTEER);
        User nearest = null;
        double minDistance = Double.MAX_VALUE;

        for (User v : volunteers) {
            double vLat = v.getLatitude() != null ? v.getLatitude() : 13.0827;
            double vLng = v.getLongitude() != null ? v.getLongitude() : 80.2707;
            double dist = DistanceCalculator.haversine(lat, lng, vLat, vLng);
            if (dist < minDistance) {
                minDistance = dist;
                nearest = v;
            }
        }
        return nearest;
    }

    public List<DeliveryAssignment> getAssignmentsForVolunteer(User volunteer) {
        List<DeliveryAssignment> mine = deliveryRepository.findByVolunteer(volunteer);
        List<DeliveryAssignment> openDispatches = deliveryRepository.findByStatus(DeliveryStatus.ASSIGNED);
        Map<Long, DeliveryAssignment> merged = new LinkedHashMap<>();
        for (DeliveryAssignment d : mine) merged.put(d.getId(), d);
        for (DeliveryAssignment d : openDispatches) merged.putIfAbsent(d.getId(), d);
        return new ArrayList<>(merged.values());
    }

    public DeliveryAssignment getDeliveryByAllocationId(Long allocationId) {
        FoodAllocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new IllegalArgumentException("Allocation not found: " + allocationId));
        return deliveryRepository.findByAllocation(allocation)
                .orElseThrow(() -> new IllegalArgumentException("Delivery not assigned yet for allocation: " + allocationId));
    }

    public List<DeliveryAssignment> getAllDeliveries() {
        return deliveryRepository.findAll();
    }

    public DeliveryAssignment getDeliveryById(Long id) {
        return deliveryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Delivery not found with id: " + id));
    }

    @Transactional
    public DeliveryAssignment updateDeliveryStatus(Long deliveryId, User actor, String newStatus, String otp, String notes) {
        DeliveryAssignment delivery = getDeliveryById(deliveryId);

        if ("ACCEPTED_BY_VOLUNTEER".equalsIgnoreCase(newStatus)) {
            if (actor != null) {
                delivery.setVolunteer(actor);
            }
            delivery.setStatus(DeliveryStatus.ACCEPTED_BY_VOLUNTEER);
        } else if ("FOOD_PICKED_UP".equalsIgnoreCase(newStatus)) {
            // Validate pickup OTP if provided or volunteer confirmation
            if (otp != null && !otp.trim().isEmpty() && !otp.trim().equals(delivery.getPickupOtp())) {
                throw new IllegalArgumentException("Invalid Donor Pickup OTP");
            }
            delivery.setStatus(DeliveryStatus.FOOD_PICKED_UP);
            delivery.setPickedUpAt(LocalDateTime.now());
            delivery.getAllocation().getDonation().setStatus(DonationStatus.PICKED_UP);
        } else if ("IN_TRANSIT".equalsIgnoreCase(newStatus)) {
            delivery.setStatus(DeliveryStatus.IN_TRANSIT);
            delivery.getAllocation().setStatus(AllocationStatus.IN_TRANSIT);
            delivery.getAllocation().getDonation().setStatus(DonationStatus.IN_TRANSIT);
            allocationRepository.save(delivery.getAllocation());
        } else if ("DELIVERED".equalsIgnoreCase(newStatus) || "VERIFIED".equalsIgnoreCase(newStatus)) {
            // NGO Receipt verification via delivery OTP
            if (otp != null && !otp.trim().isEmpty() && !otp.trim().equals(delivery.getDeliveryOtp())) {
                throw new IllegalArgumentException("Invalid Delivery OTP provided for confirmation");
            }
            delivery.setStatus(DeliveryStatus.VERIFIED);
            delivery.setDeliveredAt(LocalDateTime.now());
            delivery.getAllocation().setStatus(AllocationStatus.COMPLETED);
            delivery.getAllocation().getDonation().setStatus(DonationStatus.DELIVERED);
            allocationRepository.save(delivery.getAllocation());

            // Generate Downloadable Donation & Rescue Certificate
            createRescueCertificates(delivery);
        }

        if (notes != null) {
            delivery.setVolunteerNotes(notes);
        }

        delivery = deliveryRepository.save(delivery);

        try {
            messagingTemplate.convertAndSend("/topic/delivery/" + deliveryId, delivery);
        } catch (Exception ignored) {}

        return delivery;
    }

    @Transactional
    public DeliveryAssignment submitNgoFeedback(Long deliveryId, int rating, String feedback) {
        DeliveryAssignment delivery = getDeliveryById(deliveryId);
        delivery.setRatingByNgo(rating);
        delivery.setFeedbackByNgo(feedback);
        return deliveryRepository.save(delivery);
    }

    private void createRescueCertificates(DeliveryAssignment delivery) {
        double kg = delivery.getAllocation().getAllocatedQuantityKg();
        int meals = delivery.getAllocation().getAllocatedMealCount();
        double co2Avoided = Math.round(kg * 2.5 * 10.0) / 10.0;
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMMM yyyy"));

        // Certificate for Donor
        certificateRepository.save(Certificate.builder()
                .certificateNumber("CERT-DONOR-" + System.currentTimeMillis())
                .user(delivery.getAllocation().getDonation().getDonor())
                .allocation(delivery.getAllocation())
                .title("Certificate of Sustainable Food Rescue & Zero Waste Champion")
                .description(String.format("Awarded for preventing %.1fkg of food waste and delivering %d meals to %s.",
                        kg, meals, delivery.getAllocation().getNgo().getOrganizationName()))
                .totalKgRescued(kg)
                .mealsProvided(meals)
                .co2AvoidedKg(co2Avoided)
                .issueDate(dateStr)
                .build());

        // Certificate for Volunteer
        certificateRepository.save(Certificate.builder()
                .certificateNumber("CERT-VOLUNTEER-" + System.currentTimeMillis())
                .user(delivery.getVolunteer())
                .allocation(delivery.getAllocation())
                .title("Certificate of Distinguished Humanitarian Logistics Volunteer")
                .description(String.format("Awarded for successfully executing rescue transport of %.1fkg food avoiding %.1fkg CO2 emissions.",
                        kg, co2Avoided))
                .totalKgRescued(kg)
                .mealsProvided(meals)
                .co2AvoidedKg(co2Avoided)
                .issueDate(dateStr)
                .build());
    }
}
