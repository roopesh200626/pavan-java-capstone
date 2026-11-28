package com.foodrescue.algorithm;

import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.FoodRequest;
import com.foodrescue.entity.User;
import com.foodrescue.enums.UrgencyLevel;
import com.foodrescue.util.DistanceCalculator;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * MODULE 2 - Intelligent NGO Matching Algorithm
 * Priority Score = (0.40 × Urgency) + (0.30 × Proximity) + (0.20 × Quantity Compatibility) + (0.10 × Waiting Time)
 * All factors normalized between 0 and 100.
 */
@Component
public class IntelligentNgoMatcher {

    private static final double WEIGHT_URGENCY = 0.40;
    private static final double WEIGHT_PROXIMITY = 0.30;
    private static final double WEIGHT_QUANTITY = 0.20;
    private static final double WEIGHT_WAITING = 0.10;

    private static final double MAX_PROXIMITY_RADIUS_KM = 35.0; // Max acceptable radius for rescue
    private static final double MAX_WAITING_HOURS = 48.0;

    /**
     * Validates and ranks eligible NGOs for a given donation
     */
    public List<AlgorithmModels.ScoredNgoMatch> rankEligibleNgos(FoodDonation donation, List<FoodRequest> openRequests) {
        List<AlgorithmModels.ScoredNgoMatch> matches = new ArrayList<>();

        if (donation.isExpired() || donation.getRemainingQuantityKg() <= 0) {
            return matches;
        }

        for (FoodRequest req : openRequests) {
            User ngo = req.getNgo();

            // 1. Safety & Eligibility Validations
            boolean safetyPassed = Boolean.TRUE.equals(donation.getSafetyChecklistCompleted());
            
            // Dietary compatibility: If NGO requires vegetarian only, donation must be vegetarian
            boolean dietaryPassed = !Boolean.TRUE.equals(req.getRequiresVegetarianOnly()) || Boolean.TRUE.equals(donation.getIsVegetarian());
            
            // Category compatibility: if preferred category is set, check or accept general
            boolean categoryMatch = req.getPreferredCategory() == null || req.getPreferredCategory().equals(donation.getCategory());

            // Storage capacity check
            boolean storagePassed = req.getMaxStorageCapacityKg() == null || req.getMaxStorageCapacityKg() >= 5.0;

            // Distance calculation
            double distanceKm = DistanceCalculator.haversine(
                    donation.getPickupLatitude(), donation.getPickupLongitude(),
                    req.getDeliveryLatitude(), req.getDeliveryLongitude()
            );

            // Estimated delivery time
            int deliveryMinutes = DistanceCalculator.estimateDurationMinutes(distanceKm);

            // Safe consumption window check: food must not expire before arrival + safe margin (30 mins)
            LocalDateTime estimatedArrival = LocalDateTime.now().plusMinutes(deliveryMinutes + 30);
            boolean timeWindowPassed = donation.getSafeConsumptionDeadline() != null &&
                    donation.getSafeConsumptionDeadline().isAfter(estimatedArrival);

            if (!safetyPassed || !dietaryPassed || !storagePassed || !timeWindowPassed || distanceKm > MAX_PROXIMITY_RADIUS_KM) {
                continue; // Skip ineligible match
            }

            // 2. Normalized Factors Calculation (0 - 100)

            // A. Urgency (0 - 100)
            double urgencyScore = calculateUrgencyScore(req.getUrgency());

            // B. Geographical Proximity (0 - 100)
            // Closer is higher score: 0km -> 100, MAX_PROXIMITY_RADIUS_KM -> 0
            double proximityScore = Math.max(0, 100.0 * (1.0 - (distanceKm / MAX_PROXIMITY_RADIUS_KM)));

            // C. Quantity Compatibility (0 - 100)
            // Perfect match = 100, ratio of min/max
            double reqNeeded = req.getRequiredQuantityKg() - req.getFulfilledQuantityKg();
            double donAvailable = donation.getRemainingQuantityKg();
            double quantityScore;
            if (reqNeeded <= 0 || donAvailable <= 0) {
                quantityScore = 0;
            } else {
                double ratio = Math.min(reqNeeded, donAvailable) / Math.max(reqNeeded, donAvailable);
                quantityScore = Math.min(100.0, ratio * 100.0);
            }

            // D. Waiting Time (0 - 100)
            // Longer waiting time = higher score (fairness in queue)
            long hoursWaiting = req.getCreatedAt() != null ? 
                    Duration.between(req.getCreatedAt(), LocalDateTime.now()).toHours() : 1;
            double waitingTimeScore = Math.min(100.0, (hoursWaiting / MAX_WAITING_HOURS) * 100.0);

            // Weighted Total Priority Score
            double totalScore = (WEIGHT_URGENCY * urgencyScore) +
                                (WEIGHT_PROXIMITY * proximityScore) +
                                (WEIGHT_QUANTITY * quantityScore) +
                                (WEIGHT_WAITING * waitingTimeScore);

            totalScore = Math.round(totalScore * 100.0) / 100.0;

            String explanation = String.format(
                    "Priority Score: %.1f | Urgency: %.0f (40%%), Proximity: %.1fkm (%.0f pts, 30%%), " +
                    "Qty Match: %.0f (20%%), Wait: %dh (%.0f pts, 10%%)",
                    totalScore, urgencyScore, distanceKm, proximityScore, quantityScore, hoursWaiting, waitingTimeScore
            );

            matches.add(AlgorithmModels.ScoredNgoMatch.builder()
                    .ngoId(ngo.getId())
                    .ngoName(ngo.getOrganizationName() != null ? ngo.getOrganizationName() : ngo.getFullName())
                    .requestId(req.getId())
                    .totalScore(totalScore)
                    .urgencyScore(urgencyScore)
                    .proximityScore(Math.round(proximityScore * 10.0) / 10.0)
                    .quantityScore(Math.round(quantityScore * 10.0) / 10.0)
                    .waitingTimeScore(Math.round(waitingTimeScore * 10.0) / 10.0)
                    .distanceKm(distanceKm)
                    .estimatedDeliveryMinutes(deliveryMinutes)
                    .explanation(explanation)
                    .safetyPassed(true)
                    .dietaryPassed(dietaryPassed)
                    .storagePassed(storagePassed)
                    .capacityPassed(true)
                    .timeWindowPassed(true)
                    .build());
        }

        // Rank by highest priority score
        matches.sort(Comparator.comparingDouble(AlgorithmModels.ScoredNgoMatch::getTotalScore).reversed());
        return matches;
    }

    private double calculateUrgencyScore(UrgencyLevel level) {
        if (level == null) return 50.0;
        return switch (level) {
            case CRITICAL -> 100.0;
            case HIGH -> 80.0;
            case MEDIUM -> 50.0;
            case LOW -> 25.0;
        };
    }
}
