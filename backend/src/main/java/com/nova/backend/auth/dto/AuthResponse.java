package com.nova.backend.auth.dto;

import com.nova.backend.user.dto.UserSummary;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        UserSummary user
) {
}

