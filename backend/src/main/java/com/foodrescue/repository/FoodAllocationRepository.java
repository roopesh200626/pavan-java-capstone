package com.foodrescue.repository;

import com.foodrescue.entity.FoodAllocation;
import com.foodrescue.entity.FoodDonation;
import com.foodrescue.entity.User;
import com.foodrescue.enums.AllocationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoodAllocationRepository extends JpaRepository<FoodAllocation, Long> {
    List<FoodAllocation> findByNgo(User ngo);
    List<FoodAllocation> findByDonation(FoodDonation donation);
    List<FoodAllocation> findByStatus(AllocationStatus status);
    List<FoodAllocation> findByDonationDonor(User donor);
    long countByStatus(AllocationStatus status);
}
