package com.nova.backend.order;

import com.nova.backend.order.dto.*;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @RequestBody @Valid CreateOrderRequest request,
            Authentication authentication) {
        String userEmail = authentication.getName();
        OrderResponse order = orderService.createOrder(request, userEmail);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    @GetMapping
    public ResponseEntity<Page<OrderResponse>> getMyOrders(
            Pageable pageable,
            Authentication authentication) {
        String userEmail = authentication.getName();
        Page<OrderResponse> orders = orderService.getUserOrders(userEmail, pageable);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> getOrder(
            @PathVariable UUID id,
            Authentication authentication) {
        String userEmail = authentication.getName();
        OrderResponse order = orderService.getOrderById(id, userEmail);
        return ResponseEntity.ok(order);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable UUID id,
            @RequestBody UpdateOrderStatusRequest request,
            Authentication authentication) {
        String userEmail = authentication.getName();
        OrderResponse order = orderService.updateOrderStatus(id, request.status(), request.message(), userEmail);
        return ResponseEntity.ok(order);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(
            @PathVariable UUID id,
            @RequestBody CancelOrderRequest request,
            Authentication authentication) {
        String userEmail = authentication.getName();
        OrderResponse order = orderService.cancelOrder(id, request.reason(), userEmail);
        return ResponseEntity.ok(order);
    }

    @GetMapping("/{id}/tracking")
    public ResponseEntity<List<OrderTrackingEventResponse>> getOrderTracking(
            @PathVariable UUID id,
            Authentication authentication) {
        String userEmail = authentication.getName();
        List<OrderTrackingEventResponse> tracking = orderService.getOrderTracking(id, userEmail);
        return ResponseEntity.ok(tracking);
    }

    // Admin endpoints
    @GetMapping("/admin/all")
    public ResponseEntity<Page<OrderResponse>> getAllOrders(Pageable pageable) {
        // Temporary: Remove authentication check for testing
        Page<OrderResponse> orders = orderService.getAllOrders(pageable);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/admin/status/{status}")
    public ResponseEntity<Page<OrderResponse>> getOrdersByStatus(
            @PathVariable OrderStatus status,
            Pageable pageable,
            Authentication authentication) {
        // Check if user has admin role
        if (!hasAdminRole(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        Page<OrderResponse> orders = orderService.getOrdersByStatus(status, pageable);
        return ResponseEntity.ok(orders);
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<OrderResponse> approveOrder(
            @PathVariable UUID id,
            @RequestBody @Valid ApproveOrderRequest request,
            Authentication authentication) {
        // Check if user has admin role
        if (!hasAdminRole(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        String adminEmail = authentication.getName();
        OrderResponse order = orderService.approveOrder(id, adminEmail, request.estimatedMinutes());
        return ResponseEntity.ok(order);
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<OrderResponse> rejectOrder(
            @PathVariable UUID id,
            @RequestBody @Valid RejectOrderRequest request,
            Authentication authentication) {
        // Check if user has admin role
        if (!hasAdminRole(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        String adminEmail = authentication.getName();
        OrderResponse order = orderService.rejectOrder(id, adminEmail, request.reason());
        return ResponseEntity.ok(order);
    }

    @PatchMapping("/{id}/admin-status")
    public ResponseEntity<OrderResponse> updateOrderStatusAdmin(
            @PathVariable UUID id,
            @RequestBody @Valid UpdateOrderStatusRequest request,
            Authentication authentication) {
        // Check if user has admin role
        if (!hasAdminRole(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        String adminEmail = authentication.getName();
        OrderResponse order = orderService.updateOrderStatusAdmin(id, request.status(), request.message(), adminEmail);
        return ResponseEntity.ok(order);
    }

    private boolean hasAdminRole(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
    }
}

