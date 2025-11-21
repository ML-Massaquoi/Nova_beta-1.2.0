package com.nova.backend.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record OtpResendRequest(
        @Email @NotBlank String email,
        @NotBlank String purpose
) {
}