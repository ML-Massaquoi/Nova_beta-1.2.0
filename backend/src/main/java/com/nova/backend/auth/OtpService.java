package com.nova.backend.auth;

import com.nova.backend.user.User;

public interface OtpService {
    void sendOtp(User user, String purpose);
    void validateOtp(User user, String purpose, String code);
}

