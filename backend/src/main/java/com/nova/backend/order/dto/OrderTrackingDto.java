package com.nova.backend.order.dto;

import java.time.Instant;
import java.util.UUID;

public record OrderTrackingDto(
        UUID id,
        String status,
        String message,
        Double latitude,
        Double longitude,
        Integer etaMinutes,
        Instant createdAt
) {
}

