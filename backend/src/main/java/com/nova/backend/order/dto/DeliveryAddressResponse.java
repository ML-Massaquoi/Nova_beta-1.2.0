package com.nova.backend.order.dto;

public record DeliveryAddressResponse(
        String street,
        String city,
        String state,
        String zipCode,
        String landmark,
        Double latitude,
        Double longitude,
        String fullAddress
) {
}