package com.foodrescue.service;
import com.foodrescue.repository.NotificationRepository;
import com.foodrescue.repository.CertificateRepository;
import com.foodrescue.repository.ComplaintRepository;
import com.foodrescue.repository.ActivityLogRepository;


import com.foodrescue.dto.AuthDtos;
import com.foodrescue.entity.ActivityLog;
import com.foodrescue.entity.User;

import com.foodrescue.repository.UserRepository;
import com.foodrescue.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final ActivityLogRepository activityLogRepository;

    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered: " + request.getEmail());
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phoneNumber(request.getPhoneNumber())
                .role(request.getRole())
                .organizationName(request.getOrganizationName())
                .address(request.getAddress())
                .latitude(request.getLatitude() != null ? request.getLatitude() : 13.0827)
                .longitude(request.getLongitude() != null ? request.getLongitude() : 80.2707)
                .active(true)
                .verified(true) // Auto-verified in development/demo
                .build();

        user = userRepository.save(user);

        activityLogRepository.save(ActivityLog.builder()
                .actorEmail(user.getEmail())
                .actorRole(user.getRole().name())
                .action("USER_REGISTERED")
                .details("Registered user account for " + user.getFullName() + " with role " + user.getRole())
                .build());

        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        return AuthDtos.AuthResponse.builder()
                .token(token)
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .organizationName(user.getOrganizationName())
                .verified(user.isVerified())
                .build();
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        if (!user.isActive()) {
            throw new IllegalStateException("Your account has been deactivated. Please contact support.");
        }

        activityLogRepository.save(ActivityLog.builder()
                .actorEmail(user.getEmail())
                .actorRole(user.getRole().name())
                .action("USER_LOGIN")
                .details("User successfully logged in")
                .build());

        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        return AuthDtos.AuthResponse.builder()
                .token(token)
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .organizationName(user.getOrganizationName())
                .verified(user.isVerified())
                .build();
    }
}