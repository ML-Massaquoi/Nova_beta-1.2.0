package com.nova.backend.order;

import com.nova.backend.order.dto.CreateOrderRequest;
import com.nova.backend.order.dto.OrderDto;

import java.util.List;
import java.util.UUID;

public interface OrderService {
    OrderDto createOrder(CreateOrderRequest request);
    List<OrderDto> myOrders();
    OrderDto getOrder(UUID orderId);
}

