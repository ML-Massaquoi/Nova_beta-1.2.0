package com.nova.backend.order.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record OrderItemDto(
        UUID id,
        UUID menuItemId,
        String name,
        int quantity,
        BigDecimal unitPrice,
        String notes
) {
}

