package com.nova.backend.auth;

import com.nova.backend.notification.MailService;
import com.nova.backend.user.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class OtpServiceImpl implements OtpService {

    private final OtpRepository otpRepository;
    private final MailService mailService;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom random = new SecureRandom();

    public OtpServiceImpl(OtpRepository otpRepository,
                          MailService mailService,
                          PasswordEncoder passwordEncoder) {
        this.otpRepository = otpRepository;
        this.mailService = mailService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void sendOtp(User user, String purpose) {
        String code = "%06d".formatted(random.nextInt(1_000_000));
        Otp otp = new Otp();
        otp.setUser(user);
        otp.setPurpose(purpose);
        otp.setCodeHash(passwordEncoder.encode(code));
        otp.setExpiresAt(Instant.now().plus(5, ChronoUnit.MINUTES));
        otp.setAttempts(0);
        otpRepository.save(otp);
        mailService.sendOtpEmail(user, code);
    }

    @Override
    @Transactional
    public void validateOtp(User user, String purpose, String code) {
        Otp otp = otpRepository.findTopByUserAndPurposeOrderByCreatedAtDesc(user, purpose)
                .orElseThrow(() -> new IllegalArgumentException("OTP not found"));
        if (otp.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalStateException("OTP expired");
        }
        if (!passwordEncoder.matches(code, otp.getCodeHash())) {
            otp.setAttempts(otp.getAttempts() + 1);
            otpRepository.save(otp);
            throw new IllegalArgumentException("Invalid OTP code");
        }
        otpRepository.delete(otp);
    }
}

