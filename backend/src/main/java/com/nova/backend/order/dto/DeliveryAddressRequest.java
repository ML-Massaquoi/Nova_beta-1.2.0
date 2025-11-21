package com.nova.backend.order.dto;

import jakarta.validation.constraints.NotBlank;

public record DeliveryAddressRequest(
        @NotBlank String street,
        @NotBlank String city,
        @NotBlank String state,
        String zipCode,
        String landmark,
        Double latitude,
        Double longitude
) {
}