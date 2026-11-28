package com.foodrescue.algorithm;

import com.foodrescue.entity.FoodDonation;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

/**
 * MODULE 2 - Expiry-Aware Priority Management
 * Uses Java PriorityQueue to prioritize donations by safe consumption deadline.
 * Shorter remaining window = higher priority.
 */
@Component
public class ExpiryPriorityManager {

    /**
     * Orders donations so the most urgent (closest to expiry) are served first.
     * Automatically filters out already-expired donations.
     */
    public List<FoodDonation> prioritizeByUrgency(List<FoodDonation> donations) {
        LocalDateTime now = LocalDateTime.now();

        // Priority queue ordered by earliest safeConsumptionDeadline
        PriorityQueue<FoodDonation> queue = new PriorityQueue<>(
                Comparator.comparing(FoodDonation::getSafeConsumptionDeadline)
        );

        for (FoodDonation d : donations) {
            // Exclude already expired or unavailable
            if (d.getSafeConsumptionDeadline() != null && d.getSafeConsumptionDeadline().isAfter(now)) {
                queue.offer(d);
            }
        }

        List<FoodDonation> sorted = new ArrayList<>();
        while (!queue.isEmpty()) {
            sorted.add(queue.poll());
        }
        return sorted;
    }

    /**
     * Identifies donations nearing expiry (< 2 hours remaining)
     */
    public List<FoodDonation> getCriticalDonations(List<FoodDonation> donations) {
        LocalDateTime now = LocalDateTime.now();
        List<FoodDonation> critical = new ArrayList<>();

        for (FoodDonation d : donations) {
            if (d.getSafeConsumptionDeadline() != null && d.getSafeConsumptionDeadline().isAfter(now)) {
                long minutesLeft = Duration.between(now, d.getSafeConsumptionDeadline()).toMinutes();
                if (minutesLeft <= 120) { // Under 2 hours
                    critical.add(d);
                }
            }
        }
        return critical;
    }
}
