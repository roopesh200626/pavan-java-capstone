package com.foodrescue.repository;

import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.User;
import com.foodrescue.enums.DonationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface FoodDonationRepository extends JpaRepository<FoodDonation, Long> {
    List<FoodDonation> findByDonor(User donor);
    List<FoodDonation> findByStatus(DonationStatus status);
    List<FoodDonation> findByStatusAndSafeConsumptionDeadlineAfter(DonationStatus status, LocalDateTime deadline);
    List<FoodDonation> findByStatusAndSafeConsumptionDeadlineBefore(DonationStatus status, LocalDateTime deadline);

    @Query("SELECT SUM(f.totalQuantityKg) FROM FoodDonation f")
    Double sumTotalDonatedKg();

    @Query("SELECT SUM(f.totalQuantityKg - f.remainingQuantityKg) FROM FoodDonation f WHERE f.status != 'EXPIRED' AND f.status != 'CANCELLED'")
    Double sumTotalRescuedKg();

    @Query("SELECT SUM(f.estimatedMealCount) FROM FoodDonation f")
    Long sumTotalMeals();

    long countByStatus(DonationStatus status);
}
