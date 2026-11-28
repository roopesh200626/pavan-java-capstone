package com.foodrescue.repository;

import com.foodrescue.entity.DeliveryAssignment;
import com.foodrescue.entity.FoodAllocation;
import com.foodrescue.entity.User;
import com.foodrescue.enums.DeliveryStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryAssignmentRepository extends JpaRepository<DeliveryAssignment, Long> {
    List<DeliveryAssignment> findByVolunteer(User volunteer);
    List<DeliveryAssignment> findByVolunteerAndStatusIn(User volunteer, List<DeliveryStatus> statuses);
    List<DeliveryAssignment> findByStatus(DeliveryStatus status);
    Optional<DeliveryAssignment> findByAllocation(FoodAllocation allocation);
    long countByStatus(DeliveryStatus status);
}
