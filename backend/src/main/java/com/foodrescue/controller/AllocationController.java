package com.foodrescue.controller;

import com.foodrescue.algorithm.AlgorithmModels;
import com.foodrescue.entity.FoodAllocation;
import com.foodrescue.entity.User;
import com.foodrescue.service.IntelligentAllocationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/allocations")
@RequiredArgsConstructor
@Tag(name = "Intelligent Allocation", description = "Core matching and allocation algorithms")
public class AllocationController {

    private final IntelligentAllocationService allocationService;

    @GetMapping("/preview-matches/{donationId}")
    @Operation(summary = "Preview multi-factor intelligent NGO matches for a donation")
    public ResponseEntity<List<AlgorithmModels.ScoredNgoMatch>> previewMatches(@PathVariable Long donationId) {
        return ResponseEntity.ok(allocationService.getRankedNgosForDonation(donationId));
    }

    @PostMapping("/execute/{donationId}")
    @Operation(summary = "Trigger Greedy Multi-NGO Intelligent Allocation for a donation")
    public ResponseEntity<AlgorithmModels.GreedyAllocationResult> executeAllocation(@PathVariable Long donationId) {
        return ResponseEntity.ok(allocationService.executeIntelligentAllocation(donationId));
    }

    @GetMapping("/my-allocations")
    @Operation(summary = "Get allocations for logged-in NGO")
    public ResponseEntity<List<FoodAllocation>> getMyAllocations(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(allocationService.getAllocationsForNgo(user));
    }

    @PostMapping("/{id}/respond")
    @Operation(summary = "Accept or reject allocated food")
    public ResponseEntity<FoodAllocation> respondToAllocation(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body) {
        boolean accept = Boolean.parseBoolean(String.valueOf(body.get("accept")));
        String reason = (String) body.get("reason");
        return ResponseEntity.ok(allocationService.respondToAllocation(id, user, accept, reason));
    }
}
