package com.foodrescue.dto;

import com.foodrescue.enums.FoodCategoryType;
import com.foodrescue.enums.UrgencyLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class DonationAndRequestDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateDonationRequest {
        @NotBlank
        private String title;
        private String description;
        @NotNull
        private FoodCategoryType category;
        @NotNull
        private Double totalQuantityKg;
        @NotNull
        private Integer estimatedMealCount;
        @NotNull
        private Boolean isVegetarian;
        private String allergenInfo;
        @NotNull
        private Boolean safetyChecklistCompleted;
        private String storageRequirement;
        private String imageUrl;
        @NotBlank
        private String pickupAddress;
        private Double pickupLatitude;
        private Double pickupLongitude;
        private LocalDateTime preparedAt;
        @NotNull
        private LocalDateTime safeConsumptionDeadline;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateFoodRequirementRequest {
        @NotBlank
        private String title;
        private String description;
        private FoodCategoryType preferredCategory;
        @NotNull
        private Double requiredQuantityKg;
        @NotNull
        private Integer requiredMealCount;
        private Boolean requiresVegetarianOnly;
        private UrgencyLevel urgency;
        @NotBlank
        private String deliveryAddress;
        @NotNull
        private Double deliveryLatitude;
        @NotNull
        private Double deliveryLongitude;
        private Integer maxStorageCapacityKg;
        private LocalDateTime neededByTime;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FeedbackRequest {
        private Integer rating;
        private String comments;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusUpdateRequest {
        private String status;
        private String notes;
        private String otp;
    }
}
