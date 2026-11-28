package com.foodrescue.algorithm;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

public class AlgorithmModels {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ScoredNgoMatch {
        private Long ngoId;
        private String ngoName;
        private Long requestId;
        private double totalScore;        // 0 to 100
        private double urgencyScore;      // 0 to 100 (weight 0.40)
        private double proximityScore;    // 0 to 100 (weight 0.30)
        private double quantityScore;     // 0 to 100 (weight 0.20)
        private double waitingTimeScore;  // 0 to 100 (weight 0.10)
        private double distanceKm;
        private int estimatedDeliveryMinutes;
        private String explanation;
        private boolean safetyPassed;
        private boolean dietaryPassed;
        private boolean storagePassed;
        private boolean capacityPassed;
        private boolean timeWindowPassed;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GreedyAllocationResult {
        private Long donationId;
        private double originalQuantityKg;
        private double allocatedQuantityKg;
        private double remainingQuantityKg;
        private int originalMealCount;
        private int allocatedMealCount;
        private int remainingMealCount;
        private List<AllocatedShare> shares;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AllocatedShare {
        private Long ngoId;
        private String ngoName;
        private Long requestId;
        private double quantityKg;
        private int mealCount;
        private double matchScore;
        private String reason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PathResult {
        private List<String> nodeSequence;
        private double totalDistanceKm;
        private int estimatedMinutes;
        private String algorithmUsed;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DemandForecastResult {
        private String areaName;
        private double historicalAvgKg;
        private double predictedDemandKg;
        private int predictedMealCount;
        private String trend; // INCREASING, STABLE, DECREASING
        private boolean sufficientData;
        private String message;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AllocationComparison {
        private String method;
        private double totalFoodRescuedKg;
        private double rescueRatePercent;
        private double avgDeliveryDistanceKm;
        private int avgUrgencyFulfilled;
        private double carbonEmissionsAvoidedKg;
        private double computationalTimeMs;
    }
}
