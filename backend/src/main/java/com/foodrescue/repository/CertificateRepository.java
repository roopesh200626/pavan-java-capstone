package com.foodrescue.repository;

import com.foodrescue.entity.Certificate;
import com.foodrescue.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    List<Certificate> findByUserOrderByCreatedAtDesc(User user);
}
