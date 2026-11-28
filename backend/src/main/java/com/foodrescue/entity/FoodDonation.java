package com.foodrescue.entity;

import com.foodrescue.enums.DonationStatus;
import com.foodrescue.enums.FoodCategoryType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "food_donations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FoodDonation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "donor_id", nullable = false)
    private User donor;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private FoodCategoryType category;

    @Column(nullable = false)
    private Double totalQuantityKg;

    @Column(nullable = false)
    private Double remainingQuantityKg;

    @Column(nullable = false)
    private Integer estimatedMealCount;

    @Column(nullable = false)
    private Integer remainingMealCount;

    @Column(nullable = false)
    private Boolean isVegetarian;

    private String allergenInfo;

    private Boolean safetyChecklistCompleted;

    private String storageRequirement; // AMBIENT, REFRIGERATED, FROZEN, HOT

    private String imageUrl;

    @Column(nullable = false)
    private String pickupAddress;

    @Column(nullable = false)
    private Double pickupLatitude;

    @Column(nullable = false)
    private Double pickupLongitude;

    @Column(nullable = false)
    private LocalDateTime preparedAt;

    @Column(nullable = false)
    private LocalDateTime safeConsumptionDeadline;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private DonationStatus status = DonationStatus.AVAILABLE;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public boolean isExpired() {
        return safeConsumptionDeadline != null && LocalDateTime.now().isAfter(safeConsumptionDeadline);
    }
}
