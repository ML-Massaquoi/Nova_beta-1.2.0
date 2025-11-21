package com.nova.backend.user.dto;

import com.nova.backend.user.Role;

import java.util.UUID;

public record UserSummary(
        String id,
        String email,
        String firstName,
        String lastName,
        String phone,
        String avatar,
        String themePreference,
        Role role,
        boolean verified,
        java.time.Instant createdAt
) {
}

