package com.foodrescue.controller;

import com.foodrescue.dto.DonationAndRequestDtos;
import com.foodrescue.entity.DeliveryAssignment;
import com.foodrescue.entity.User;
import com.foodrescue.service.DeliveryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/deliveries")
@RequiredArgsConstructor
@Tag(name = "Delivery Management", description = "Volunteer assignments, GPS tracking, and OTP verification")
public class DeliveryController {

    private final DeliveryService deliveryService;

    @PostMapping("/assign")
    @Operation(summary = "Assign volunteer to allocation (auto-selects nearest if volunteerId null)")
    public ResponseEntity<DeliveryAssignment> assignVolunteer(
            @RequestParam Long allocationId,
            @RequestParam(required = false) Long volunteerId) {
        return ResponseEntity.ok(deliveryService.assignVolunteer(allocationId, volunteerId));
    }

    @GetMapping("/my-assignments")
    @Operation(summary = "Get deliveries assigned to logged-in volunteer")
    public ResponseEntity<List<DeliveryAssignment>> getMyAssignments(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(deliveryService.getAssignmentsForVolunteer(user));
    }

    @GetMapping("/by-allocation/{allocationId}")
    @Operation(summary = "Get delivery assignment for a given allocation ID")
    public ResponseEntity<DeliveryAssignment> getDeliveryByAllocationId(@PathVariable Long allocationId) {
        return ResponseEntity.ok(deliveryService.getDeliveryByAllocationId(allocationId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get delivery assignment details by ID")
    public ResponseEntity<DeliveryAssignment> getDeliveryById(@PathVariable Long id) {
        return ResponseEntity.ok(deliveryService.getDeliveryById(id));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update delivery status (PICKED_UP, IN_TRANSIT, DELIVERED, VERIFIED)")
    public ResponseEntity<DeliveryAssignment> updateStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody DonationAndRequestDtos.StatusUpdateRequest request) {
        return ResponseEntity.ok(deliveryService.updateDeliveryStatus(
                id, user, request.getStatus(), request.getOtp(), request.getNotes()));
    }

    @PostMapping("/{id}/feedback")
    @Operation(summary = "Submit NGO receipt feedback and rating")
    public ResponseEntity<DeliveryAssignment> submitFeedback(
            @PathVariable Long id,
            @RequestBody DonationAndRequestDtos.FeedbackRequest request) {
        return ResponseEntity.ok(deliveryService.submitNgoFeedback(id, request.getRating(), request.getComments()));
    }
}
