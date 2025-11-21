package com.nova.backend.auth;

import com.nova.backend.auth.dto.AuthResponse;
import com.nova.backend.auth.dto.LoginRequest;
import com.nova.backend.auth.dto.OtpVerificationRequest;
import com.nova.backend.auth.dto.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refresh(String refreshToken);
    void verifyOtp(OtpVerificationRequest request);
    void resendOtp(String email, String purpose);
    AuthResponse createAdmin(RegisterRequest request);
}

