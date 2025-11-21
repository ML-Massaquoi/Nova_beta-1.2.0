package com.nova.backend.order;

import com.nova.backend.order.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface OrderService {
    OrderResponse createOrder(CreateOrderRequest request, String userEmail);
    Page<OrderResponse> getUserOrders(String userEmail, Pageable pageable);
    OrderResponse getOrderById(UUID orderId, String userEmail);
    OrderResponse updateOrderStatus(UUID orderId, OrderStatus status, String message, String userEmail);
    OrderResponse cancelOrder(UUID orderId, String reason, String userEmail);
    List<OrderTrackingEventResponse> getOrderTracking(UUID orderId, String userEmail);
    
    // Admin methods
    Page<OrderResponse> getAllOrders(Pageable pageable);
    Page<OrderResponse> getOrdersByStatus(OrderStatus status, Pageable pageable);
    OrderResponse approveOrder(UUID orderId, String adminEmail, Integer estimatedMinutes);
    OrderResponse rejectOrder(UUID orderId, String adminEmail, String reason);
    OrderResponse updateOrderStatusAdmin(UUID orderId, OrderStatus status, String message, String adminEmail);
}

