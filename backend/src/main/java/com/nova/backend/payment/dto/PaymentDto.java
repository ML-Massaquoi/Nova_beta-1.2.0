package com.nova.backend.payment.dto;

import com.nova.backend.payment.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record PaymentDto(
        UUID id,
        UUID orderId,
        String providerRef,
        String method,
        BigDecimal amount,
        String currency,
        PaymentStatus status,
        String failureCode,
        LocalDateTime createdAt
) {}