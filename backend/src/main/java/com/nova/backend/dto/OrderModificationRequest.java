package com.nova.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderModificationRequest {
    private List<OrderItemModification> itemModifications;
    private String specialInstructions;
    private String deliveryAddressChanges;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemModification {
        private String itemId;
        private Integer newQuantity; // null to remove item
        private String specialRequests;
    }
}