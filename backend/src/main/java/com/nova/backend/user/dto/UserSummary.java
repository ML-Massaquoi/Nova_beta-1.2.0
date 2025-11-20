package com.nova.backend.user.dto;

import com.nova.backend.user.Role;

import java.util.UUID;

public record UserSummary(
        UUID id,
        String email,
        String fullName,
        String profilePictureUrl,
        String themePreference,
        Role role
) {
}

