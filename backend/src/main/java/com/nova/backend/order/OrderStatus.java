package com.nova.backend.order;

public enum OrderStatus {
    AWAITING_APPROVAL,
    APPROVED,
    CONFIRMED,
    PREPARING,
    READY_FOR_PICKUP,
    OUT_FOR_DELIVERY,
    DELIVERED,
    CANCELLED,
    REJECTED
}

