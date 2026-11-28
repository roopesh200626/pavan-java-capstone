package com.foodrescue.entity;

import com.foodrescue.enums.FoodCategoryType;
import com.foodrescue.enums.RequestStatus;
import com.foodrescue.enums.UrgencyLevel;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "food_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FoodRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "ngo_id", nullable = false)
    private User ngo;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private FoodCategoryType preferredCategory;

    @Column(nullable = false)
    private Double requiredQuantityKg;

    @Column(nullable = false)
    private Double fulfilledQuantityKg;

    @Column(nullable = false)
    private Integer requiredMealCount;

    @Column(nullable = false)
    private Integer fulfilledMealCount;

    private Boolean requiresVegetarianOnly;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private UrgencyLevel urgency = UrgencyLevel.MEDIUM;

    @Column(nullable = false)
    private String deliveryAddress;

    @Column(nullable = false)
    private Double deliveryLatitude;

    @Column(nullable = false)
    private Double deliveryLongitude;

    private Integer maxStorageCapacityKg;

    private LocalDateTime neededByTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private RequestStatus status = RequestStatus.OPEN;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
