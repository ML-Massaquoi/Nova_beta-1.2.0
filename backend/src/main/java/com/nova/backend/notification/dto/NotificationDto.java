package com.nova.backend.notification.dto;

import com.nova.backend.notification.NotificationChannel;

import java.time.Instant;
import java.util.UUID;

public record NotificationDto(
        UUID id,
        NotificationChannel channel,
        String title,
        String message,
        String payloadJson,
        Instant createdAt,
        Instant readAt
) {
}

