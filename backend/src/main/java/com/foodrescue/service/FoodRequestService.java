package com.foodrescue.service;
import com.foodrescue.repository.NotificationRepository;
import com.foodrescue.repository.CertificateRepository;
import com.foodrescue.repository.ComplaintRepository;
import com.foodrescue.repository.ActivityLogRepository;


import com.foodrescue.dto.DonationAndRequestDtos;
import com.foodrescue.entity.ActivityLog;
import com.foodrescue.entity.FoodRequest;
import com.foodrescue.entity.Notification;
import com.foodrescue.entity.User;
import com.foodrescue.enums.RequestStatus;
import com.foodrescue.enums.UrgencyLevel;

import com.foodrescue.repository.FoodRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodRequestService {

    private final FoodRequestRepository requestRepository;
    private final NotificationRepository notificationRepository;
    private final ActivityLogRepository activityLogRepository;

    @Transactional
    public FoodRequest createRequest(User ngo, DonationAndRequestDtos.CreateFoodRequirementRequest reqDto) {
        FoodRequest request = FoodRequest.builder()
                .ngo(ngo)
                .title(reqDto.getTitle())
                .description(reqDto.getDescription())
                .preferredCategory(reqDto.getPreferredCategory())
                .requiredQuantityKg(reqDto.getRequiredQuantityKg())
                .fulfilledQuantityKg(0.0)
                .requiredMealCount(reqDto.getRequiredMealCount())
                .fulfilledMealCount(0)
                .requiresVegetarianOnly(reqDto.getRequiresVegetarianOnly() != null ? reqDto.getRequiresVegetarianOnly() : false)
                .urgency(reqDto.getUrgency() != null ? reqDto.getUrgency() : UrgencyLevel.MEDIUM)
                .deliveryAddress(reqDto.getDeliveryAddress())
                .deliveryLatitude(reqDto.getDeliveryLatitude())
                .deliveryLongitude(reqDto.getDeliveryLongitude())
                .maxStorageCapacityKg(reqDto.getMaxStorageCapacityKg() != null ? reqDto.getMaxStorageCapacityKg() : 100)
                .neededByTime(reqDto.getNeededByTime() != null ? reqDto.getNeededByTime() : LocalDateTime.now().plusHours(12))
                .status(RequestStatus.OPEN)
                .build();

        request = requestRepository.save(request);

        notificationRepository.save(Notification.builder()
                .user(ngo)
                .title("Requirement Submitted")
                .message("Requirement for " + request.getRequiredQuantityKg() + "kg food logged with urgency " + request.getUrgency())
                .notificationType("REQUEST_CREATED")
                .referenceId(request.getId())
                .build());

        activityLogRepository.save(ActivityLog.builder()
                .actorEmail(ngo.getEmail())
                .actorRole(ngo.getRole().name())
                .action("CREATE_FOOD_REQUEST")
                .details("Logged request id=" + request.getId() + " urgency=" + request.getUrgency())
                .build());

        return request;
    }

    public List<FoodRequest> getRequestsByNgo(User ngo) {
        return requestRepository.findByNgo(ngo);
    }

    public List<FoodRequest> getOpenRequests() {
        return requestRepository.findByStatusIn(List.of(RequestStatus.OPEN, RequestStatus.PARTIALLY_FULFILLED));
    }

    public List<FoodRequest> getAllRequests() {
        return requestRepository.findAll();
    }
}