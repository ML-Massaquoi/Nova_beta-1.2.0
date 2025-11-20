package com.nova.backend.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record OtpVerificationRequest(
        @Email @NotBlank String email,
        @NotBlank String purpose,
        @Pattern(regexp = "\\d{4,6}") String code
) {
}

