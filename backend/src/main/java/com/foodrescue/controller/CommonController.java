package com.foodrescue.controller;
import com.foodrescue.repository.NotificationRepository;
import com.foodrescue.repository.CertificateRepository;
import com.foodrescue.repository.ComplaintRepository;
import com.foodrescue.repository.ActivityLogRepository;


import com.foodrescue.entity.Certificate;
import com.foodrescue.entity.Notification;
import com.foodrescue.entity.User;

import com.foodrescue.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/common")
@RequiredArgsConstructor
@Tag(name = "Common & Notifications", description = "Notifications, certificates, public impact stats")
public class CommonController {

    private final NotificationRepository notificationRepository;
    private final CertificateRepository certificateRepository;
    private final AnalyticsService analyticsService;

    @GetMapping("/notifications")
    @Operation(summary = "Get notifications for logged-in user")
    public ResponseEntity<List<Notification>> getMyNotifications(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(notificationRepository.findByUserOrderByCreatedAtDesc(user));
    }

    @PatchMapping("/notifications/{id}/read")
    @Operation(summary = "Mark notification as read")
    public ResponseEntity<Void> markNotificationRead(@PathVariable Long id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
        return ResponseEntity.ok().build();
    }

    @GetMapping("/certificates")
    @Operation(summary = "Get rescue & donation acknowledgement certificates for user")
    public ResponseEntity<List<Certificate>> getMyCertificates(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(certificateRepository.findByUserOrderByCreatedAtDesc(user));
    }

    @GetMapping("/public/impact")
    @Operation(summary = "Public sustainability and impact counters for landing page")
    public ResponseEntity<Map<String, Object>> getPublicImpact() {
        return ResponseEntity.ok(analyticsService.getComprehensiveAnalytics());
    }
}