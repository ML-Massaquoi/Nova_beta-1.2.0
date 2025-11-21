package com.nova.backend.order.dto;

import jakarta.validation.constraints.NotBlank;

public record RejectOrderRequest(
        @NotBlank(message = "Rejection reason is required")
        String reason
) {
}