package com.nova.backend.order.dto;

import com.nova.backend.order.OrderStatus;

import java.time.Instant;
import java.util.UUID;

public record OrderTrackingEventResponse(
        UUID id,
        OrderStatus status,
        String message,
        Double latitude,
        Double longitude,
        Integer etaMinutes,
        Instant createdAt
) {
}