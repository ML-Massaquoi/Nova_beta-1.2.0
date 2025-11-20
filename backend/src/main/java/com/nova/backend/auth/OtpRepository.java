package com.nova.backend.auth;

import com.nova.backend.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface OtpRepository extends JpaRepository<Otp, UUID> {
    Optional<Otp> findTopByUserAndPurposeOrderByCreatedAtDesc(User user, String purpose);
    void deleteByExpiresAtBefore(Instant cutoff);
}

