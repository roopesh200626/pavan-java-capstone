package com.foodrescue.config;

import com.foodrescue.entity.*;
import com.foodrescue.enums.*;
import com.foodrescue.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final FoodDonationRepository donationRepository;
    private final FoodRequestRepository requestRepository;
    private final FoodAllocationRepository allocationRepository;
    private final DeliveryAssignmentRepository deliveryRepository;
    private final NotificationRepository notificationRepository;
    private final ComplaintRepository complaintRepository;
    private final CertificateRepository certificateRepository;
    private final ActivityLogRepository activityLogRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded with demonstration data.");
            return;
        }

        log.info("Seeding realistic Chennai, India demonstration data for Food Rescue Platform...");

        // 1. Seed Core Demo Users
        String encPassword = passwordEncoder.encode("Password@123");

        User donorUser = userRepository.save(User.builder()
                .email("donor@foodrescue.org")
                .password(encPassword)
                .fullName("Grand Chola Banquets")
                .phoneNumber("+91 98401 11223")
                .role(RoleName.ROLE_DONOR)
                .organizationName("ITC Grand Chola Luxury Dining")
                .address("Guindy, Chennai, Tamil Nadu 600032")
                .latitude(13.0105)
                .longitude(80.2207)
                .active(true)
                .verified(true)
                .build());

        User ngoUser = userRepository.save(User.builder()
                .email("ngo@foodrescue.org")
                .password(encPassword)
                .fullName("Anbu Orphanage & Care Foundation")
                .phoneNumber("+91 98402 33445")
                .role(RoleName.ROLE_NGO)
                .organizationName("Anbu Seva Trust")
                .address("T. Nagar, Chennai, Tamil Nadu 600017")
                .latitude(13.0418)
                .longitude(80.2341)
                .active(true)
                .verified(true)
                .build());

        User volunteerUser = userRepository.save(User.builder()
                .email("volunteer@foodrescue.org")
                .password(encPassword)
                .fullName("Karthik Subramanian")
                .phoneNumber("+91 98403 55667")
                .role(RoleName.ROLE_VOLUNTEER)
                .organizationName("Green Earth Youth Responders")
                .address("Saidapet, Chennai, Tamil Nadu 600015")
                .latitude(13.0213)
                .longitude(80.2231)
                .active(true)
                .verified(true)
                .build());

        User adminUser = userRepository.save(User.builder()
                .email("admin@foodrescue.org")
                .password(encPassword)
                .fullName("Chief Administrative Officer")
                .phoneNumber("+91 98400 99999")
                .role(RoleName.ROLE_ADMIN)
                .organizationName("Tamil Nadu Food Safety and Rescue Mission")
                .address("Secretariat, Fort St. George, Chennai 600009")
                .latitude(13.0797)
                .longitude(80.2872)
                .active(true)
                .verified(true)
                .build());

        // 2. Seed 20 Sample Donors across Chennai
        String[] donorNames = {
                "Leela Palace Banquets", "Saravana Bhavan T.Nagar", "A2B Adyar Ananda Bhavan",
                "Taj Coromandel", "Sangeetha Veg Restaurant", "The Residency Towers",
                "Courtyard Marriott", "Hot Breads Bakery Alwarpet", "Reliance Smart Supermarket",
                "Nilgiris Supermarket Anna Nagar", "Murugan Idli Shop", "Copper Chimney Cathedral",
                "Hilton Chennai Ekkatuthuthangal", "Poonamallee Wedding Hall", "Sri Krishna Sweets",
                "Phoenix Marketcity Food Court", "Express Avenue Cafeteria", "Ratna Cafe Triplicane",
                "Dindigul Thalappakatti Velachery", "Nolambur Community Hall"
        };
        double[][] donorCoords = {
                {13.0135, 80.2588}, {13.0405, 80.2335}, {13.0064, 80.2575},
                {13.0560, 80.2443}, {13.0335, 80.2690}, {13.0425, 80.2415},
                {13.0601, 80.2482}, {13.0330, 80.2505}, {13.0280, 80.2150},
                {13.0850, 80.2100}, {13.0430, 80.2310}, {13.0480, 80.2510},
                {13.0180, 80.2030}, {13.0510, 80.0890}, {13.0410, 80.2340},
                {12.9915, 80.2170}, {13.0585, 80.2640}, {13.0570, 80.2780},
                {12.9800, 80.2220}, {13.0750, 80.1650}
        };

        List<User> sampleDonors = new ArrayList<>();
        sampleDonors.add(donorUser);
        for (int i = 0; i < donorNames.length; i++) {
            sampleDonors.add(userRepository.save(User.builder()
                    .email("donor" + (i + 1) + "@chennaifood.in")
                    .password(encPassword)
                    .fullName(donorNames[i])
                    .phoneNumber("+91 9840" + (10000 + i))
                    .role(RoleName.ROLE_DONOR)
                    .organizationName(donorNames[i])
                    .address(donorNames[i] + ", Chennai")
                    .latitude(donorCoords[i][0])
                    .longitude(donorCoords[i][1])
                    .active(true)
                    .verified(true)
                    .build()));
        }

        // 3. Seed 15 Sample NGOs across Chennai
        String[] ngoNames = {
                "Akshaya Trust Home", "Udhavum Karangal NGO", "Kakkum Karangal Shelter",
                "Little Drops Old Age Home", "Sneha Children Foundation", "Smile Welfare Society",
                "Karunai Illam Orphanage", "Asha Nivas Social Centre", "Grace Children Home",
                "Seva Samajam Hostel", "Annai Teresa Community Care", "Banyan Mental Health Trust",
                "Child Haven International", "Malar Shelter for Women", "Rotary Community Kitchen"
        };
        double[][] ngoCoords = {
                {13.0380, 80.2420}, {13.0900, 80.2150}, {13.0650, 80.2600},
                {13.0120, 80.1980}, {13.0450, 80.2250}, {13.0800, 80.2800},
                {13.0250, 80.2380}, {13.0510, 80.2430}, {12.9750, 80.2180},
                {13.0710, 80.2520}, {12.9240, 80.1250}, {12.9980, 80.1800},
                {13.0320, 80.2120}, {13.0580, 80.2290}, {13.0830, 80.2710}
        };

        List<User> sampleNgos = new ArrayList<>();
        sampleNgos.add(ngoUser);
        for (int i = 0; i < ngoNames.length; i++) {
            sampleNgos.add(userRepository.save(User.builder()
                    .email("ngo" + (i + 1) + "@chennaicentral.org")
                    .password(encPassword)
                    .fullName(ngoNames[i])
                    .phoneNumber("+91 9841" + (20000 + i))
                    .role(RoleName.ROLE_NGO)
                    .organizationName(ngoNames[i])
                    .address(ngoNames[i] + ", Chennai")
                    .latitude(ngoCoords[i][0])
                    .longitude(ngoCoords[i][1])
                    .active(true)
                    .verified(true)
                    .build()));
        }

        // 4. Seed 20 Volunteers
        String[] volNames = {
                "Priya Natarajan", "Rahul Ramanathan", "Anandhi Krishnan", "Vignesh Sundar",
                "Divya Balaji", "Suresh Kumar", "Meena Venkat", "Ganesh Murugan",
                "Lakshmi Narayanan", "Deepak Chandran", "Swathi Raghavan", "Manoj Prabhakar",
                "Nithya Sridhar", "Ravi Shankar", "Keerthi Vasan", "Saravanan R",
                "Bhavani Shankar", "Arun Prakash", "Shalini Mohan", "Dinesh K"
        };
        for (int i = 0; i < volNames.length; i++) {
            userRepository.save(User.builder()
                    .email("vol" + (i + 1) + "@foodrescue.org")
                    .password(encPassword)
                    .fullName(volNames[i])
                    .phoneNumber("+91 9842" + (30000 + i))
                    .role(RoleName.ROLE_VOLUNTEER)
                    .organizationName("Chennai Zero Hunger Brigade")
                    .address("Zone " + (i % 5 + 1) + ", Chennai")
                    .latitude(13.0000 + (new Random().nextDouble() * 0.12))
                    .longitude(80.1800 + (new Random().nextDouble() * 0.10))
                    .active(true)
                    .verified(true)
                    .build());
        }

        // 5. Seed 100 Sample Food Donations
        Random rand = new Random(42);
        String[] titles = {
                "Fresh Steamed Basmati Rice & Mixed Vegetable Dal", "Assorted Artisanal Breads and Danish Pastries",
                "South Indian Meal Combo (Sambar, Kootu, Poriyal)", "Fresh Farm Green Salads & Seasonal Apples",
                "Vegetable Biryani with Cucumber Raita", "Surplus Bakery Loaves and Multigrain Rolls",
                "Paneer Butter Masala with Fresh Phulkas", "Idli and Medu Vada with Coconut Chutney",
                "Fresh Seasonal Bananas and Sweet Oranges", "Executive Buffet Surplus (Pasta, Curry, Pulao)"
        };
        FoodCategoryType[] categories = {
                FoodCategoryType.COOKED_MEALS, FoodCategoryType.BAKERY_PRODUCTS,
                FoodCategoryType.COOKED_MEALS, FoodCategoryType.FRUITS_AND_VEGETABLES,
                FoodCategoryType.COOKED_MEALS, FoodCategoryType.BAKERY_PRODUCTS,
                FoodCategoryType.COOKED_MEALS, FoodCategoryType.COOKED_MEALS,
                FoodCategoryType.FRUITS_AND_VEGETABLES, FoodCategoryType.COOKED_MEALS
        };
        String[] images = {
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500",
                "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500",
                "https://images.unsplash.com/photo-1613292443284-c7743d22e032?w=500",
                "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500",
                "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500"
        };

        List<FoodDonation> donations = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (int i = 0; i < 100; i++) {
            User d = sampleDonors.get(i % sampleDonors.size());
            int typeIdx = i % titles.length;
            double qty = 15.0 + (rand.nextInt(35));
            int meals = (int) Math.round(qty * 2.5);

            // Stagger deadlines: some available, some future, a few completed historical
            LocalDateTime prepTime = now.minusHours(rand.nextInt(6) + 1);
            LocalDateTime deadline = now.plusHours(rand.nextInt(8) + 2); // 2 to 10 hours remaining

            DonationStatus status = DonationStatus.AVAILABLE;
            double remQty = qty;
            int remMeals = meals;

            if (i >= 80) {
                status = DonationStatus.DELIVERED;
                remQty = 0;
                remMeals = 0;
            } else if (i >= 70) {
                status = DonationStatus.ALLOCATED;
                remQty = 0;
                remMeals = 0;
            }

            donations.add(donationRepository.save(FoodDonation.builder()
                    .donor(d)
                    .title(titles[typeIdx] + " #" + (i + 1))
                    .description("Prepared in certified hygienic kitchen. Safe temperature maintained under strict FSSAI protocol.")
                    .category(categories[typeIdx])
                    .totalQuantityKg(qty)
                    .remainingQuantityKg(remQty)
                    .estimatedMealCount(meals)
                    .remainingMealCount(remMeals)
                    .isVegetarian(i % 5 != 0) // mostly veg
                    .allergenInfo(i % 4 == 0 ? "Contains dairy / gluten" : "No common allergens")
                    .safetyChecklistCompleted(true)
                    .storageRequirement(i % 3 == 0 ? "HOT" : (i % 3 == 1 ? "AMBIENT" : "REFRIGERATED"))
                    .imageUrl(images[i % images.length])
                    .pickupAddress(d.getAddress())
                    .pickupLatitude(d.getLatitude())
                    .pickupLongitude(d.getLongitude())
                    .preparedAt(prepTime)
                    .safeConsumptionDeadline(deadline)
                    .status(status)
                    .build()));
        }

        // 6. Seed 50 Sample Food Requests
        UrgencyLevel[] urgencies = {UrgencyLevel.CRITICAL, UrgencyLevel.HIGH, UrgencyLevel.MEDIUM, UrgencyLevel.LOW};
        List<FoodRequest> requests = new ArrayList<>();

        for (int i = 0; i < 50; i++) {
            User ngo = sampleNgos.get(i % sampleNgos.size());
            double reqQty = 20.0 + rand.nextInt(40);
            int reqMeals = (int) Math.round(reqQty * 2.5);

            requests.add(requestRepository.save(FoodRequest.builder()
                    .ngo(ngo)
                    .title("Emergency Meal Requirement for " + ngo.getFullName())
                    .description("Hot nutritious meal required for shelter residents and children evening food service.")
                    .preferredCategory(categories[i % categories.length])
                    .requiredQuantityKg(reqQty)
                    .fulfilledQuantityKg(i >= 35 ? reqQty : (i >= 25 ? reqQty / 2 : 0))
                    .requiredMealCount(reqMeals)
                    .fulfilledMealCount(i >= 35 ? reqMeals : (i >= 25 ? reqMeals / 2 : 0))
                    .requiresVegetarianOnly(i % 2 == 0)
                    .urgency(urgencies[i % urgencies.length])
                    .deliveryAddress(ngo.getAddress())
                    .deliveryLatitude(ngo.getLatitude())
                    .deliveryLongitude(ngo.getLongitude())
                    .maxStorageCapacityKg(150)
                    .neededByTime(now.plusHours(rand.nextInt(12) + 3))
                    .status(i >= 35 ? RequestStatus.FULFILLED : (i >= 25 ? RequestStatus.PARTIALLY_FULFILLED : RequestStatus.OPEN))
                    .build()));
        }

        // 7. Seed Sample Completed Allocations and Deliveries for Historical Impact
        for (int i = 0; i < 15; i++) {
            FoodDonation donation = donations.get(80 + i);
            FoodRequest req = requests.get(35 + i);

            FoodAllocation alloc = allocationRepository.save(FoodAllocation.builder()
                    .donation(donation)
                    .request(req)
                    .ngo(req.getNgo())
                    .allocatedQuantityKg(donation.getTotalQuantityKg())
                    .allocatedMealCount(donation.getEstimatedMealCount())
                    .matchScore(94.5 - (i * 0.8))
                    .matchExplanation("Optimal multi-factor score: High urgency match, distance < 4.2km.")
                    .status(AllocationStatus.COMPLETED)
                    .build());

            deliveryRepository.save(DeliveryAssignment.builder()
                    .allocation(alloc)
                    .volunteer(volunteerUser)
                    .status(DeliveryStatus.VERIFIED)
                    .pickupOtp("482910")
                    .deliveryOtp("920183")
                    .pickupLatitude(donation.getPickupLatitude())
                    .pickupLongitude(donation.getPickupLongitude())
                    .destinationLatitude(req.getDeliveryLatitude())
                    .destinationLongitude(req.getDeliveryLongitude())
                    .currentLatitude(req.getDeliveryLatitude())
                    .currentLongitude(req.getDeliveryLongitude())
                    .estimatedDistanceKm(4.8)
                    .estimatedDurationMinutes(18)
                    .pickedUpAt(now.minusDays(i + 1).minusHours(2))
                    .deliveredAt(now.minusDays(i + 1).minusMinutes(40))
                    .ratingByNgo(5)
                    .feedbackByNgo("Food arrived fresh, steaming hot, and perfectly intact! Blessed support.")
                    .build());
        }

        // 8. Seed sample activity logs and certificates
        activityLogRepository.save(ActivityLog.builder()
                .actorEmail("system.ai")
                .actorRole("SYSTEM")
                .action("SYSTEM_INIT")
                .details("Intelligent Rescue and Redistribution Platform initialized with production seed data")
                .build());

        log.info("Database seeding successfully completed with 21 Donors, 16 NGOs, 21 Volunteers, 100 Donations, 50 Requests!");
    }
}
