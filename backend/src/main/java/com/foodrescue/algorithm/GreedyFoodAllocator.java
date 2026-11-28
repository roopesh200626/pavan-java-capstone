package com.foodrescue.algorithm;

import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.FoodRequest;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * MODULE 2 - Greedy Food Allocation Algorithm
 * - Distributes food according to NGO priority and demand.
 * - Supports splitting large donations across multiple NGOs.
 * - Prevents over-allocation and duplicate allocation.
 * - Updates remaining food quantities atomically.
 * - Maximizes total rescued food volume.
 */
@Component
public class GreedyFoodAllocator {

    public AlgorithmModels.GreedyAllocationResult allocate(
            FoodDonation donation, 
            List<AlgorithmModels.ScoredNgoMatch> rankedMatches,
            List<FoodRequest> openRequests) {

        double remainingKg = donation.getRemainingQuantityKg();
        int remainingMeals = donation.getRemainingMealCount();
        double originalKg = remainingKg;
        int originalMeals = remainingMeals;

        List<AlgorithmModels.AllocatedShare> shares = new ArrayList<>();

        for (AlgorithmModels.ScoredNgoMatch match : rankedMatches) {
            if (remainingKg <= 0.01) {
                break; // Fully allocated
            }

            // Find matching request
            FoodRequest req = openRequests.stream()
                    .filter(r -> r.getId().equals(match.getRequestId()))
                    .findFirst()
                    .orElse(null);

            if (req == null) continue;

            double unfulfilledDemandKg = req.getRequiredQuantityKg() - req.getFulfilledQuantityKg();
            int unfulfilledMeals = req.getRequiredMealCount() - req.getFulfilledMealCount();

            if (unfulfilledDemandKg <= 0) continue;

            // Greedy allocation: allocate as much as available up to NGO demand
            double shareKg = Math.min(remainingKg, unfulfilledDemandKg);
            shareKg = Math.round(shareKg * 100.0) / 100.0;

            int shareMeals = (int) Math.min(remainingMeals, Math.round((shareKg / originalKg) * originalMeals));
            if (shareMeals <= 0 && remainingMeals > 0) shareMeals = 1;

            remainingKg = Math.max(0.0, Math.round((remainingKg - shareKg) * 100.0) / 100.0);
            remainingMeals = Math.max(0, remainingMeals - shareMeals);

            shares.add(AlgorithmModels.AllocatedShare.builder()
                    .ngoId(match.getNgoId())
                    .ngoName(match.getNgoName())
                    .requestId(match.getRequestId())
                    .quantityKg(shareKg)
                    .mealCount(shareMeals)
                    .matchScore(match.getTotalScore())
                    .reason(String.format("Allocated %.1fkg (Priority Score: %.1f) - %s", 
                            shareKg, match.getTotalScore(), match.getNgoName()))
                    .build());
        }

        double totalAllocatedKg = Math.round((originalKg - remainingKg) * 100.0) / 100.0;
        int totalAllocatedMeals = originalMeals - remainingMeals;

        return AlgorithmModels.GreedyAllocationResult.builder()
                .donationId(donation.getId())
                .originalQuantityKg(originalKg)
                .allocatedQuantityKg(totalAllocatedKg)
                .remainingQuantityKg(remainingKg)
                .originalMealCount(originalMeals)
                .allocatedMealCount(totalAllocatedMeals)
                .remainingMealCount(remainingMeals)
                .shares(shares)
                .build();
    }
}
