package com.nova.backend.order;

import com.nova.backend.order.dto.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.math.BigDecimal;
import java.util.List;

@Mapper(componentModel = "spring")
public interface OrderMapper {
    
    @Mapping(target = "orderNumber", source = "orderNumber")
    @Mapping(target = "items", expression = "java(toItemResponses(order.getItems()))")
    @Mapping(target = "deliveryAddress", expression = "java(parseDeliveryAddress(order.getDeliveryAddressJson()))")
    @Mapping(target = "paymentMethod", constant = "CASH") // Default for now
    @Mapping(target = "estimatedDeliveryMinutes", constant = "30") // Default estimate
    OrderResponse toResponse(Order order);

    @Mapping(target = "menuItemId", source = "menuItem.id")
    @Mapping(target = "name", source = "menuItem.name")
    @Mapping(target = "totalPrice", expression = "java(calculateTotalPrice(item))")
    OrderItemResponse toItemResponse(OrderItem item);

    @Mapping(target = "status", expression = "java(parseOrderStatus(event.getStatus()))")
    OrderTrackingEventResponse toTrackingResponse(OrderTrackingEvent event);

    List<OrderItemResponse> toItemResponses(Iterable<OrderItem> items);

    default BigDecimal calculateTotalPrice(OrderItem item) {
        return item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
    }

    default OrderStatus parseOrderStatus(String status) {
        try {
            return OrderStatus.valueOf(status);
        } catch (IllegalArgumentException e) {
            return OrderStatus.AWAITING_APPROVAL;
        }
    }

    default DeliveryAddressResponse parseDeliveryAddress(String json) {
        if (json == null || json.isEmpty()) {
            return new DeliveryAddressResponse("", "", "", "", "", null, null, "");
        }
        
        // Simple JSON parsing - in production, use a proper JSON library
        try {
            String street = extractJsonValue(json, "street");
            String city = extractJsonValue(json, "city");
            String state = extractJsonValue(json, "state");
            String zipCode = extractJsonValue(json, "zipCode");
            String landmark = extractJsonValue(json, "landmark");
            
            String fullAddress = String.format("%s, %s, %s %s", 
                street, city, state, zipCode).replaceAll(",\\s*,", ",").trim();
            
            return new DeliveryAddressResponse(street, city, state, zipCode, landmark, 
                null, null, fullAddress);
        } catch (Exception e) {
            return new DeliveryAddressResponse("", "", "", "", "", null, null, "");
        }
    }

    default String extractJsonValue(String json, String key) {
        String pattern = "\"" + key + "\":\"([^\"]*?)\"";
        java.util.regex.Pattern p = java.util.regex.Pattern.compile(pattern);
        java.util.regex.Matcher m = p.matcher(json);
        return m.find() ? m.group(1) : "";
    }
}

