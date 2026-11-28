package com.foodrescue.algorithm;

import com.foodrescue.entity.FoodRequest;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

/**
 * MODULE 2 - Demand Forecasting using Historical Moving Averages
 * Predicts required food quantities in specific geographical zones.
 */
@Component
public class DemandForecaster {

    public List<AlgorithmModels.DemandForecastResult> forecastDemand(List<FoodRequest> historicalRequests) {
        List<AlgorithmModels.DemandForecastResult> results = new ArrayList<>();

        if (historicalRequests == null || historicalRequests.size() < 5) {
            // Insufficient data safeguard as required by prompt
            results.add(AlgorithmModels.DemandForecastResult.builder()
                    .areaName("Overall Region")
                    .historicalAvgKg(0.0)
                    .predictedDemandKg(0.0)
                    .predictedMealCount(0)
                    .trend("INSUFFICIENT_DATA")
                    .sufficientData(false)
                    .message("Insufficient historical request data (minimum 5 requests needed for statistical reliability).")
                    .build());
            return results;
        }

        // Group by approximate area/address keyword or postal hub
        Map<String, List<FoodRequest>> areaMap = historicalRequests.stream()
                .collect(Collectors.groupingBy(r -> extractAreaName(r.getDeliveryAddress())));

        for (Map.Entry<String, List<FoodRequest>> entry : areaMap.entrySet()) {
            String area = entry.getKey();
            List<FoodRequest> list = entry.getValue();

            if (list.size() < 2) {
                results.add(AlgorithmModels.DemandForecastResult.builder()
                        .areaName(area)
                        .historicalAvgKg(list.get(0).getRequiredQuantityKg())
                        .predictedDemandKg(list.get(0).getRequiredQuantityKg())
                        .predictedMealCount(list.get(0).getRequiredMealCount())
                        .trend("STABLE")
                        .sufficientData(false)
                        .message("Limited data points for area " + area + "; forecast requires more entries.")
                        .build());
                continue;
            }

            // Simple Moving Average
            double totalKg = list.stream().mapToDouble(FoodRequest::getRequiredQuantityKg).sum();
            int totalMeals = list.stream().mapToInt(FoodRequest::getRequiredMealCount).sum();
            double avgKg = totalKg / list.size();
            double avgMeals = (double) totalMeals / list.size();

            // Exponential / Recent Weighting: weight last half more heavily
            int half = list.size() / 2;
            double recentAvg = list.subList(half, list.size()).stream()
                    .mapToDouble(FoodRequest::getRequiredQuantityKg).average().orElse(avgKg);

            double forecastKg = Math.round((0.4 * avgKg + 0.6 * recentAvg) * 10.0) / 10.0;
            int forecastMeals = (int) Math.round(forecastKg * 2.5); // 1kg ~ 2.5 meals

            String trend = forecastKg > avgKg * 1.05 ? "INCREASING" : 
                          (forecastKg < avgKg * 0.95 ? "DECREASING" : "STABLE");

            results.add(AlgorithmModels.DemandForecastResult.builder()
                    .areaName(area)
                    .historicalAvgKg(Math.round(avgKg * 10.0) / 10.0)
                    .predictedDemandKg(forecastKg)
                    .predictedMealCount(forecastMeals)
                    .trend(trend)
                    .sufficientData(true)
                    .message(String.format("Forecast calculated via weighted moving average over %d historical requests.", list.size()))
                    .build());
        }

        return results;
    }

    private String extractAreaName(String address) {
        if (address == null || address.isBlank()) return "Central Chennai";
        String[] parts = address.split(",");
        if (parts.length > 1) {
            return parts[0].trim();
        }
        return address.trim();
    }
}
