package com.nova.backend.order.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CreateOrderRequest(
        @NotEmpty List<OrderItemRequest> items,
        @NotNull String deliveryAddress,
        String instructions
) {
}

