package com.nova.backend.controller;

import com.nova.backend.model.*;
import com.nova.backend.service.OrderTrackingService;
import com.nova.backend.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class OrderTrackingController {
    
    private final OrderTrackingService orderTrackingService;
    
    @GetMapping("/{orderId}")
    pub
    @Autowired
    private OrderTrackingService orderTrackingService;
    
    @Autowired
    private NotificationService notificationService;
    
    // Get order details
    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrder(@PathVariable String orderId) {
        try {
            Order order = orderTrackingService.getOrderById(orderId);
            return ResponseEntity.ok(order);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // Get user's order history
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Order>> getUserOrders(@PathVariable String userId) {
        List<Order> orders = orderTrackingService.getUserOrders(userId);
        return ResponseEntity.ok(orders);
    }
    
    // Update order status (admin/driver only)
    @PostMapping("/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(
            @PathVariable String orderId,
            @RequestBody Map<String, String> request) {
        try {
            String statusStr = request.get("status");
            String message = request.get("message");
            String updatedBy = request.get("updatedBy");
            
            OrderStatus newStatus = OrderStatus.valueOf(statusStr.toUpperCase());
            Order updatedOrder = orderTrackingService.updateOrderStatus(orderId, newStatus, message, updatedBy);
            
            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Cancel order
    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<Order> cancelOrder(
            @PathVariable String orderId,
            @RequestBody Map<String, String> request) {
        try {
            String reason = request.get("reason");
            Order cancelledOrder = orderTrackingService.cancelOrder(orderId, reason);
            return ResponseEntity.ok(cancelledOrder);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Modify order (within allowed window)
    @PutMapping("/{orderId}/modify")
    public ResponseEntity<Order> modifyOrder(
            @PathVariable String orderId,
            @RequestBody OrderModificationRequest request) {
        try {
            Order modifiedOrder = orderTrackingService.modifyOrder(orderId, request);
            return ResponseEntity.ok(modifiedOrder);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Reorder from previous order
    @PostMapping("/{orderId}/reorder")
    public ResponseEntity<Order> reorder(@PathVariable String orderId) {
        try {
            Order newOrder = orderTrackingService.reorderFromPrevious(orderId);
            return ResponseEntity.ok(newOrder);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Chat functionality
    @GetMapping("/{orderId}/chat")
    public ResponseEntity<List<ChatMessage>> getChatMessages(@PathVariable String orderId) {
        List<ChatMessage> messages = orderTrackingService.getChatMessages(orderId);
        return ResponseEntity.ok(messages);
    }
    
    @PostMapping("/{orderId}/chat")
    public ResponseEntity<ChatMessage> sendChatMessage(
            @PathVariable String orderId,
            @RequestBody ChatMessageRequest request) {
        try {
            ChatMessage message = orderTrackingService.sendChatMessage(
                orderId, 
                request.getMessage(), 
                request.getSenderId(), 
                ChatMessage.SenderType.valueOf(request.getSenderType().toUpperCase())
            );
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/{orderId}/chat/mark-read")
    public ResponseEntity<Void> markMessagesAsRead(@PathVariable String orderId) {
        orderTrackingService.markChatMessagesAsRead(orderId);
        return ResponseEntity.ok().build();
    }
    
    // Driver location tracking
    @GetMapping("/driver/{driverId}/location")
    public ResponseEntity<Location> getDriverLocation(@PathVariable String driverId) {
        try {
            Location location = orderTrackingService.getDriverLocation(driverId);
            return ResponseEntity.ok(location);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/driver/{driverId}/location")
    public ResponseEntity<Void> updateDriverLocation(
            @PathVariable String driverId,
            @RequestBody LocationUpdateRequest request) {
        try {
            orderTrackingService.updateDriverLocation(
                driverId, 
                request.getLatitude(), 
                request.getLongitude(), 
                request.getAddress()
            );
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Delivery proof
    @GetMapping("/{orderId}/delivery-proof")
    public ResponseEntity<DeliveryProof> getDeliveryProof(@PathVariable String orderId) {
        try {
            DeliveryProof proof = orderTrackingService.getDeliveryProof(orderId);
            return ResponseEntity.ok(proof);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/{orderId}/delivery-proof")
    public ResponseEntity<DeliveryProof> uploadDeliveryProof(
            @PathVariable String orderId,
            @RequestParam("photo") MultipartFile photo,
            @RequestParam("latitude") double latitude,
            @RequestParam("longitude") double longitude,
            @RequestParam(value = "notes", required = false) String notes,
            @RequestParam("driverId") String driverId) {
        try {
            DeliveryProof proof = orderTrackingService.uploadDeliveryProof(
                orderId, photo, latitude, longitude, notes, driverId
            );
            return ResponseEntity.ok(proof);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Get estimated delivery time
    @GetMapping("/{orderId}/eta")
    public ResponseEntity<Map<String, Object>> getEstimatedDeliveryTime(@PathVariable String orderId) {
        try {
            Map<String, Object> eta = orderTrackingService.calculateETA(orderId);
            return ResponseEntity.ok(eta);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Get active orders for a driver
    @GetMapping("/driver/{driverId}/active")
    public ResponseEntity<List<Order>> getDriverActiveOrders(@PathVariable String driverId) {
        List<Order> orders = orderTrackingService.getDriverActiveOrders(driverId);
        return ResponseEntity.ok(orders);
    }
    
    // Assign driver to order
    @PostMapping("/{orderId}/assign-driver")
    public ResponseEntity<Order> assignDriver(
            @PathVariable String orderId,
            @RequestBody Map<String, String> request) {
        try {
            String driverId = request.get("driverId");
            Order updatedOrder = orderTrackingService.assignDriverToOrder(orderId, driverId);
            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}