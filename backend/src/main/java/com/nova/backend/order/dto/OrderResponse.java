package com.nova.backend.order.dto;

import com.nova.backend.order.OrderStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderResponse(
        UUID id,
        String orderNumber,
        OrderStatus status,
        List<OrderItemResponse> items,
        BigDecimal totalAmount,
        DeliveryAddressResponse deliveryAddress,
        String instructions,
        String paymentMethod,
        String paymentStatus,
        Instant createdAt,
        Instant updatedAt,
        Integer estimatedDeliveryMinutes
) {
}