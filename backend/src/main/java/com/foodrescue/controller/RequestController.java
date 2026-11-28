package com.foodrescue.controller;

import com.foodrescue.dto.DonationAndRequestDtos;
import com.foodrescue.entity.FoodRequest;
import com.foodrescue.entity.User;
import com.foodrescue.service.FoodRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
@Tag(name = "Food Requests", description = "NGO food requirement submission and management")
public class RequestController {

    private final FoodRequestService requestService;

    @PostMapping
    @Operation(summary = "Create food requirement request by NGO")
    public ResponseEntity<FoodRequest> createRequest(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody DonationAndRequestDtos.CreateFoodRequirementRequest request) {
        return ResponseEntity.ok(requestService.createRequest(user, request));
    }

    @GetMapping("/my-requests")
    @Operation(summary = "Get requests created by logged-in NGO")
    public ResponseEntity<List<FoodRequest>> getMyRequests(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(requestService.getRequestsByNgo(user));
    }

    @GetMapping("/open")
    @Operation(summary = "Get all open requirements")
    public ResponseEntity<List<FoodRequest>> getOpenRequests() {
        return ResponseEntity.ok(requestService.getOpenRequests());
    }
}
