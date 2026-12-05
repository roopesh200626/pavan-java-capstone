package com.foodrescue.controller;

import com.foodrescue.dto.DonationAndRequestDtos;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.User;
import com.foodrescue.service.FoodDonationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
@Tag(name = "Food Donations", description = "Food donation creation, expiry management, and retrieval")
public class DonationController {

    private final FoodDonationService donationService;

    @PostMapping
    @Operation(summary = "Create new food donation")
    public ResponseEntity<FoodDonation> createDonation(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody DonationAndRequestDtos.CreateDonationRequest request) {
        return ResponseEntity.ok(donationService.createDonation(user, request));
    }

    @GetMapping("/my-donations")
    @Operation(summary = "Get donations made by logged-in donor")
    public ResponseEntity<List<FoodDonation>> getMyDonations(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(donationService.getDonationsByDonor(user));
    }

    @GetMapping("/available")
    @Operation(summary = "Get all available, non-expired donations ordered by urgency")
    public ResponseEntity<List<FoodDonation>> getAvailableDonations() {
        return ResponseEntity.ok(donationService.getAvailableDonations());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get donation details by ID")
    public ResponseEntity<FoodDonation> getDonationById(@PathVariable Long id) {
        return ResponseEntity.ok(donationService.getDonationById(id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing food donation")
    public ResponseEntity<FoodDonation> updateDonation(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody DonationAndRequestDtos.CreateDonationRequest request) {
        return ResponseEntity.ok(donationService.updateDonation(id, user, request));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel a donation")
    public ResponseEntity<FoodDonation> cancelDonation(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(donationService.cancelDonation(id, user));
    }
}
