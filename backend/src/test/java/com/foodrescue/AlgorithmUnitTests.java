package com.foodrescue;

import com.foodrescue.algorithm.*;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.FoodRequest;
import com.foodrescue.entity.User;
import com.foodrescue.enums.FoodCategoryType;
import com.foodrescue.enums.RoleName;
import com.foodrescue.enums.UrgencyLevel;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class AlgorithmUnitTests {

    private final IntelligentNgoMatcher matcher = new IntelligentNgoMatcher();
    private final GreedyFoodAllocator allocator = new GreedyFoodAllocator();
    private final ExpiryPriorityManager expiryManager = new ExpiryPriorityManager();
    private final DijkstraRouteOptimizer dijkstra = new DijkstraRouteOptimizer();

    @Test
    @DisplayName("Test Intelligent Weighted NGO Matching Formula & Ranking")
    void testIntelligentNgoMatching() {
        User donor = User.builder().id(1L).organizationName("Donor Palace").build();
        FoodDonation donation = FoodDonation.builder()
                .id(101L)
                .donor(donor)
                .title("50 Meals Surplus")
                .totalQuantityKg(20.0)
                .remainingQuantityKg(20.0)
                .estimatedMealCount(50)
                .category(FoodCategoryType.COOKED_MEALS)
                .isVegetarian(true)
                .safetyChecklistCompleted(true)
                .pickupLatitude(13.0400)
                .pickupLongitude(80.2300)
                .safeConsumptionDeadline(LocalDateTime.now().plusHours(4))
                .build();

        User ngo1 = User.builder().id(201L).organizationName("Urgent Shelter").role(RoleName.ROLE_NGO).build();
        FoodRequest req1 = FoodRequest.builder()
                .id(301L)
                .ngo(ngo1)
                .requiredQuantityKg(20.0)
                .fulfilledQuantityKg(0.0)
                .requiredMealCount(50)
                .fulfilledMealCount(0)
                .urgency(UrgencyLevel.CRITICAL) // 40% factor = 100 pts
                .deliveryLatitude(13.0420)     // ~0.3 km away = ~99 pts proximity
                .deliveryLongitude(80.2320)
                .requiresVegetarianOnly(true)
                .createdAt(LocalDateTime.now().minusHours(12))
                .build();

        User ngo2 = User.builder().id(202L).organizationName("Low Priority Distant NGO").role(RoleName.ROLE_NGO).build();
        FoodRequest req2 = FoodRequest.builder()
                .id(302L)
                .ngo(ngo2)
                .requiredQuantityKg(10.0)
                .fulfilledQuantityKg(0.0)
                .requiredMealCount(25)
                .fulfilledMealCount(0)
                .urgency(UrgencyLevel.LOW)      // 40% factor = 25 pts
                .deliveryLatitude(13.2000)     // ~20 km away
                .deliveryLongitude(80.3500)
                .requiresVegetarianOnly(false)
                .createdAt(LocalDateTime.now().minusHours(1))
                .build();

        List<AlgorithmModels.ScoredNgoMatch> matches = matcher.rankEligibleNgos(donation, List.of(req1, req2));

        assertFalse(matches.isEmpty());
        assertEquals(2, matches.size());
        // req1 (Urgent Shelter) must have a much higher priority score than req2
        assertTrue(matches.get(0).getTotalScore() > matches.get(1).getTotalScore());
        assertEquals("Urgent Shelter", matches.get(0).getNgoName());
        assertTrue(matches.get(0).getTotalScore() >= 80.0, "Critical close match score should be >= 80");
    }

    @Test
    @DisplayName("Test Greedy Food Allocation and Multi-NGO Splitting")
    void testGreedyAllocationSplitting() {
        FoodDonation donation = FoodDonation.builder()
                .id(102L)
                .totalQuantityKg(50.0)
                .remainingQuantityKg(50.0)
                .estimatedMealCount(125)
                .remainingMealCount(125)
                .build();

        FoodRequest reqA = FoodRequest.builder().id(401L).requiredQuantityKg(30.0).fulfilledQuantityKg(0.0).requiredMealCount(75).fulfilledMealCount(0).build();
        FoodRequest reqB = FoodRequest.builder().id(402L).requiredQuantityKg(30.0).fulfilledQuantityKg(0.0).requiredMealCount(75).fulfilledMealCount(0).build();

        AlgorithmModels.ScoredNgoMatch matchA = AlgorithmModels.ScoredNgoMatch.builder().ngoId(1L).ngoName("NGO A").requestId(401L).totalScore(90.0).build();
        AlgorithmModels.ScoredNgoMatch matchB = AlgorithmModels.ScoredNgoMatch.builder().ngoId(2L).ngoName("NGO B").requestId(402L).totalScore(75.0).build();

        AlgorithmModels.GreedyAllocationResult res = allocator.allocate(donation, List.of(matchA, matchB), List.of(reqA, reqB));

        // 50kg split: 30kg to NGO A, 20kg to NGO B, 0kg remaining
        assertEquals(50.0, res.getAllocatedQuantityKg());
        assertEquals(0.0, res.getRemainingQuantityKg());
        assertEquals(2, res.getShares().size());
        assertEquals(30.0, res.getShares().get(0).getQuantityKg());
        assertEquals(20.0, res.getShares().get(1).getQuantityKg());
    }

    @Test
    @DisplayName("Test Expiry Priority Queue Orders Earliest Deadline First")
    void testExpiryPriorityManagement() {
        LocalDateTime now = LocalDateTime.now();
        FoodDonation d1 = FoodDonation.builder().id(1L).safeConsumptionDeadline(now.plusHours(6)).build();
        FoodDonation d2 = FoodDonation.builder().id(2L).safeConsumptionDeadline(now.plusHours(1)).build(); // earliest
        FoodDonation d3 = FoodDonation.builder().id(3L).safeConsumptionDeadline(now.plusHours(3)).build();
        FoodDonation dExpired = FoodDonation.builder().id(4L).safeConsumptionDeadline(now.minusHours(1)).build(); // expired

        List<FoodDonation> prioritized = expiryManager.prioritizeByUrgency(List.of(d1, d2, d3, dExpired));

        // Expired should be filtered out, size = 3
        assertEquals(3, prioritized.size());
        // d2 (1 hr) should be first, then d3 (3 hrs), then d1 (6 hrs)
        assertEquals(2L, prioritized.get(0).getId());
        assertEquals(3L, prioritized.get(1).getId());
        assertEquals(1L, prioritized.get(2).getId());
    }

    @Test
    @DisplayName("Test Dijkstra Shortest Path Routing on Urban Grid")
    void testDijkstraRouting() {
        Map<String, List<DijkstraRouteOptimizer.Edge>> graph = new HashMap<>();
        graph.put("Kitchen_A", List.of(
                new DijkstraRouteOptimizer.Edge("Hub_B", 4.0),
                new DijkstraRouteOptimizer.Edge("Hub_C", 2.0)
        ));
        graph.put("Hub_C", List.of(
                new DijkstraRouteOptimizer.Edge("Hub_B", 1.0),
                new DijkstraRouteOptimizer.Edge("Shelter_D", 5.0)
        ));
        graph.put("Hub_B", List.of(
                new DijkstraRouteOptimizer.Edge("Shelter_D", 2.0)
        ));
        graph.put("Shelter_D", Collections.emptyList());

        // Path should be Kitchen_A -> Hub_C -> Hub_B -> Shelter_D with total weight 2 + 1 + 2 = 5.0 km
        AlgorithmModels.PathResult result = dijkstra.findShortestPath(graph, "Kitchen_A", "Shelter_D");

        assertEquals(5.0, result.getTotalDistanceKm());
        assertEquals(List.of("Kitchen_A", "Hub_C", "Hub_B", "Shelter_D"), result.getNodeSequence());
    }
}
