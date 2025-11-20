package com.nova.backend.order.dto;

import com.nova.backend.order.OrderStatus;
import com.nova.backend.payment.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderDto(
        UUID id,
        OrderStatus status,
        PaymentStatus paymentStatus,
        BigDecimal totalAmount,
        String deliveryAddress,
        String instructions,
        Instant createdAt,
        List<OrderItemDto> items,
        List<OrderTrackingDto> timeline
) {
}

