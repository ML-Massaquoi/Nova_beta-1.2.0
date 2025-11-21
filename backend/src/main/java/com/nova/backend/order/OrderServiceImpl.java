package com.nova.backend.order;

import com.nova.backend.menu.MenuItem;
import com.nova.backend.menu.MenuItemRepository;
import com.nova.backend.order.dto.*;
import com.nova.backend.user.User;
import com.nova.backend.user.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderTrackingRepository trackingRepository;
    private final MenuItemRepository menuItemRepository;
    private final UserRepository userRepository;
    private final OrderMapper orderMapper;

    public OrderServiceImpl(OrderRepository orderRepository,
                            OrderTrackingRepository trackingRepository,
                            MenuItemRepository menuItemRepository,
                            UserRepository userRepository,
                            OrderMapper orderMapper) {
        this.orderRepository = orderRepository;
        this.trackingRepository = trackingRepository;
        this.menuItemRepository = menuItemRepository;
        this.userRepository = userRepository;
        this.orderMapper = orderMapper;
    }

    @Override
    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail.toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // Create order
        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.AWAITING_APPROVAL);
        order.setPaymentStatus("PENDING");
        order.setInstructions(request.instructions());
        
        // Set delivery address as JSON
        String addressJson = String.format(
            "{\"street\":\"%s\",\"city\":\"%s\",\"state\":\"%s\",\"zipCode\":\"%s\",\"landmark\":\"%s\"}",
            request.deliveryAddress().street(),
            request.deliveryAddress().city(),
            request.deliveryAddress().state(),
            request.deliveryAddress().zipCode() != null ? request.deliveryAddress().zipCode() : "",
            request.deliveryAddress().landmark() != null ? request.deliveryAddress().landmark() : ""
        );
        order.setDeliveryAddressJson(addressJson);

        // Calculate total and create order items
        BigDecimal total = BigDecimal.ZERO;
        var orderItems = new ArrayList<OrderItem>();
        
        for (var itemRequest : request.items()) {
            MenuItem menuItem = menuItemRepository.findById(itemRequest.menuItemId())
                    .orElseThrow(() -> new IllegalArgumentException("Menu item not found: " + itemRequest.menuItemId()));
            
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMenuItem(menuItem);
            orderItem.setQuantity(itemRequest.quantity());
            orderItem.setUnitPrice(itemRequest.unitPrice());
            orderItem.setNotes(itemRequest.notes());
            
            BigDecimal lineTotal = itemRequest.unitPrice().multiply(BigDecimal.valueOf(itemRequest.quantity()));
            total = total.add(lineTotal);
            orderItems.add(orderItem);
        }
        
        order.setItems(new java.util.LinkedHashSet<>(orderItems));
        order.setTotalAmount(total);
        
        // Generate order number
        order.setOrderNumber("NV" + System.currentTimeMillis());
        
        Order savedOrder = orderRepository.save(order);

        // Create initial tracking event
        OrderTrackingEvent trackingEvent = new OrderTrackingEvent();
        trackingEvent.setOrder(savedOrder);
        trackingEvent.setStatus(OrderStatus.AWAITING_APPROVAL.name());
        trackingEvent.setMessage("Order placed successfully - awaiting restaurant approval");
        trackingRepository.save(trackingEvent);

        return orderMapper.toResponse(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getUserOrders(String userEmail, Pageable pageable) {
        User user = userRepository.findByEmail(userEmail.toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        Page<Order> orders = orderRepository.findByUserOrderByCreatedAtDesc(user, pageable);
        return orders.map(orderMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(UUID orderId, String userEmail) {
        User user = userRepository.findByEmail(userEmail.toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        Order order = orderRepository.findByIdAndUser(orderId, user)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        
        return orderMapper.toResponse(order);
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(UUID orderId, OrderStatus status, String message, String userEmail) {
        User user = userRepository.findByEmail(userEmail.toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        Order order = orderRepository.findByIdAndUser(orderId, user)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        
        // Only allow certain status transitions for regular users
        if (!canUserUpdateStatus(order.getStatus(), status)) {
            throw new IllegalArgumentException("Invalid status transition");
        }
        
        order.setStatus(status);
        Order savedOrder = orderRepository.save(order);

        // Create tracking event
        OrderTrackingEvent trackingEvent = new OrderTrackingEvent();
        trackingEvent.setOrder(savedOrder);
        trackingEvent.setStatus(status.name());
        trackingEvent.setMessage(message != null ? message : "Status updated to " + status.name());
        trackingRepository.save(trackingEvent);

        return orderMapper.toResponse(savedOrder);
    }

    @Override
    @Transactional
    public OrderResponse cancelOrder(UUID orderId, String reason, String userEmail) {
        User user = userRepository.findByEmail(userEmail.toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        Order order = orderRepository.findByIdAndUser(orderId, user)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        
        // Only allow cancellation for certain statuses
        if (!canCancelOrder(order.getStatus())) {
            throw new IllegalArgumentException("Order cannot be cancelled at this stage");
        }
        
        order.setStatus(OrderStatus.CANCELLED);
        Order savedOrder = orderRepository.save(order);

        // Create tracking event
        OrderTrackingEvent trackingEvent = new OrderTrackingEvent();
        trackingEvent.setOrder(savedOrder);
        trackingEvent.setStatus(OrderStatus.CANCELLED.name());
        trackingEvent.setMessage("Order cancelled: " + reason);
        trackingRepository.save(trackingEvent);

        return orderMapper.toResponse(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderTrackingEventResponse> getOrderTracking(UUID orderId, String userEmail) {
        User user = userRepository.findByEmail(userEmail.toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        Order order = orderRepository.findByIdAndUser(orderId, user)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        
        List<OrderTrackingEvent> events = trackingRepository.findByOrderIdOrderByCreatedAtAsc(orderId);
        return events.stream()
                .map(orderMapper::toTrackingResponse)
                .toList();
    }

    private boolean canUserUpdateStatus(OrderStatus currentStatus, OrderStatus newStatus) {
        // Users can only cancel their orders
        return newStatus == OrderStatus.CANCELLED && canCancelOrder(currentStatus);
    }

    private boolean canCancelOrder(OrderStatus currentStatus) {
        return currentStatus == OrderStatus.AWAITING_APPROVAL || 
               currentStatus == OrderStatus.APPROVED ||
               currentStatus == OrderStatus.CONFIRMED;
    }

    // Admin methods implementation
    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getAllOrders(Pageable pageable) {
        Page<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc(pageable);
        return orders.map(orderMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getOrdersByStatus(OrderStatus status, Pageable pageable) {
        Page<Order> orders = orderRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
        return orders.map(orderMapper::toResponse);
    }

    @Override
    @Transactional
    public OrderResponse approveOrder(UUID orderId, String adminEmail, Integer estimatedMinutes) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        
        if (order.getStatus() != OrderStatus.AWAITING_APPROVAL) {
            throw new IllegalArgumentException("Order is not awaiting approval");
        }
        
        order.setStatus(OrderStatus.APPROVED);
        Order savedOrder = orderRepository.save(order);

        // Create tracking event
        OrderTrackingEvent trackingEvent = new OrderTrackingEvent();
        trackingEvent.setOrder(savedOrder);
        trackingEvent.setStatus(OrderStatus.APPROVED.name());
        trackingEvent.setMessage("Order approved by restaurant - preparation will begin shortly");
        if (estimatedMinutes != null) {
            trackingEvent.setEtaMinutes(estimatedMinutes);
        }
        trackingRepository.save(trackingEvent);

        return orderMapper.toResponse(savedOrder);
    }

    @Override
    @Transactional
    public OrderResponse rejectOrder(UUID orderId, String adminEmail, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        
        if (order.getStatus() != OrderStatus.AWAITING_APPROVAL) {
            throw new IllegalArgumentException("Order is not awaiting approval");
        }
        
        order.setStatus(OrderStatus.REJECTED);
        Order savedOrder = orderRepository.save(order);

        // Create tracking event
        OrderTrackingEvent trackingEvent = new OrderTrackingEvent();
        trackingEvent.setOrder(savedOrder);
        trackingEvent.setStatus(OrderStatus.REJECTED.name());
        trackingEvent.setMessage("Order rejected: " + (reason != null ? reason : "Unable to fulfill order"));
        trackingRepository.save(trackingEvent);

        return orderMapper.toResponse(savedOrder);
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatusAdmin(UUID orderId, OrderStatus status, String message, String adminEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        
        order.setStatus(status);
        Order savedOrder = orderRepository.save(order);

        // Create tracking event
        OrderTrackingEvent trackingEvent = new OrderTrackingEvent();
        trackingEvent.setOrder(savedOrder);
        trackingEvent.setStatus(status.name());
        trackingEvent.setMessage(message != null ? message : "Status updated to " + status.name());
        trackingRepository.save(trackingEvent);

        return orderMapper.toResponse(savedOrder);
    }
}