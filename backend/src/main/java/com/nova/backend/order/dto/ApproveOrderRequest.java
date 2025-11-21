package com.nova.backend.order.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ApproveOrderRequest(
        @NotNull
        @Min(value = 5, message = "Estimated time must be at least 5 minutes")
        Integer estimatedMinutes,
        
        String message
) {
}