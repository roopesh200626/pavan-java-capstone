package com.foodrescue.controller;

import com.foodrescue.entity.*;
import com.foodrescue.repository.*;
import com.foodrescue.repository.NotificationRepository;
import com.foodrescue.repository.CertificateRepository;
import com.foodrescue.repository.ComplaintRepository;
import com.foodrescue.repository.ActivityLogRepository;

import com.foodrescue.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Administration & Analytics", description = "Admin dashboard controls, reports, and activity logs")
public class AdminController {

    private final UserRepository userRepository;
    private final FoodDonationRepository donationRepository;
    private final DeliveryAssignmentRepository deliveryRepository;
    private final ComplaintRepository complaintRepository;
    private final ActivityLogRepository activityLogRepository;
    private final AnalyticsService analyticsService;

    @GetMapping("/analytics")
    @Operation(summary = "Comprehensive platform analytics, wastage%, demand/supply, benchmarks")
    public ResponseEntity<Map<String, Object>> getAnalytics() {
        return ResponseEntity.ok(analyticsService.getComprehensiveAnalytics());
    }

    @GetMapping("/users")
    @Operation(summary = "List all platform users with roles and status")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PatchMapping("/users/{id}/status")
    @Operation(summary = "Activate, deactivate or verify user account")
    public ResponseEntity<User> updateUserStatus(
            @PathVariable Long id,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) Boolean verified) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (active != null) user.setActive(active);
        if (verified != null) user.setVerified(verified);
        return ResponseEntity.ok(userRepository.save(user));
    }

    @GetMapping("/activity-logs")
    @Operation(summary = "Get administrative and intelligent engine activity logs")
    public ResponseEntity<List<ActivityLog>> getActivityLogs() {
        return ResponseEntity.ok(activityLogRepository.findTop100ByOrderByTimestampDesc());
    }

    @GetMapping("/complaints")
    @Operation(summary = "Get user complaints and feedback")
    public ResponseEntity<List<Complaint>> getComplaints() {
        return ResponseEntity.ok(complaintRepository.findAllByOrderByCreatedAtDesc());
    }

    @PatchMapping("/complaints/{id}")
    @Operation(summary = "Resolve or update user complaint")
    public ResponseEntity<Complaint> updateComplaint(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String adminNotes) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
        complaint.setStatus(status);
        if (adminNotes != null) complaint.setAdminNotes(adminNotes);
        return ResponseEntity.ok(complaintRepository.save(complaint));
    }
}
