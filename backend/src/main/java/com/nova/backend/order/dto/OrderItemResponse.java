package com.nova.backend.order.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record OrderItemResponse(
        UUID id,
        UUID menuItemId,
        String name,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal totalPrice,
        String notes
) {
}