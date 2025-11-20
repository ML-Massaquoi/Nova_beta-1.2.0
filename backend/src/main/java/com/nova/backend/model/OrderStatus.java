package com.nova.backend.model;

public enum OrderStatus {
    PENDING("Order is being processed"),
    CONFIRMED("Order confirmed and sent to restaurant"),
    IN_PREPARATION("Food is being prepared"),
    READY_FOR_PICKUP("Order is ready for pickup"),
    OUT_FOR_DELIVERY("Driver is on the way"),
    DELIVERED("Order has been delivered"),
    CANCELLED("Order has been cancelled");
    
    private final String description;
    
    OrderStatus(String description) {
        this.description = description;
    }
    
    public String getDescription() {
        return description;
    }
    
    public boolean isActive() {
        return this != DELIVERED && this != CANCELLED;
    }
    
    public boolean canTransitionTo(OrderStatus newStatus) {
        switch (this) {
            case PENDING:
                return newStatus == CONFIRMED || newStatus == CANCELLED;
            case CONFIRMED:
                return newStatus == IN_PREPARATION || newStatus == CANCELLED;
            case IN_PREPARATION:
                return newStatus == READY_FOR_PICKUP || newStatus == CANCELLED;
            case READY_FOR_PICKUP:
                return newStatus == OUT_FOR_DELIVERY || newStatus == CANCELLED;
            case OUT_FOR_DELIVERY:
                return newStatus == DELIVERED;
            case DELIVERED:
            case CANCELLED:
                return false;
            default:
                return false;
        }
    }
}