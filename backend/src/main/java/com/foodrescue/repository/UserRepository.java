package com.foodrescue.repository;

import com.foodrescue.entity.User;
import com.foodrescue.enums.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRole(RoleName role);
    List<User> findByRoleAndActiveTrue(RoleName role);
    List<User> findByRoleAndVerifiedTrue(RoleName role);
    long countByRole(RoleName role);
    long countByActiveTrue();
}
