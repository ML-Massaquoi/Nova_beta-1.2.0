package com.nova.backend.user.dto;

import jakarta.validation.constraints.NotBlank;

public record UserUpdateRequest(
        @NotBlank String fullName,
        String phoneNumber,
        String profilePictureUrl
) {
}

