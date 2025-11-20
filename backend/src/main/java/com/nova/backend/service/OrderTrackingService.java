package com.nova.backend.service;

import com.nova.backend.model.*;
import com.nova.backend.repository.*;
import com.nova.backend.dto.LocationUpdateDto;
import com.nova.backend.dto.ChatMessageDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderTrackingService {
    
    private final OrderRepository orderRepository;
    private final DriverRepository driverRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final DeliveryProofRepository deliveryProofRepository;
    private final NotificationService notificationService;
    private final FileStorageService fileStorageService;
    private final SimpMessagingTemplate messagingTemplate;
    
    @Transactional(readOnly = true)
    public Optional<Order> getOrderById(String orderId) {
        return orderRepository.findById(orderId);
    }
    
    @Transactional(readOnly = true)
    public List<Order> getUserOrderHistory(String userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }
    
    @Transactional
    public Order updateOrderStatus(String orderId, OrderStatus newStatus, String message) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        OrderStatus previousStatus = order.getStatus();
        order.addStatusHistory(newStatus, message);
        
        Order savedOrder = orderRepository.save(order);
        
        // Send real-time update to user
        messagingTemplate.convertAndSend("/topic/order/" + orderId, savedOrder);
        
        // Send push notification
        sendStatusUpdateNotification(savedOrder, previousStatus, newStatus);
        
        log.info("Order {} status updated from {} to {}", orderId, previousStatus, newStatus);
        
        return savedOrder;
    }
    
    @Transactional
    public Order assignDriverToOrder(String orderId, String driverId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        Driver driver = driverRepository.findById(driverId)
            .orElseThrow(() -> new RuntimeException("Driver not found"));
        
        if (!driver.canTakeOrder()) {
            throw new RuntimeException("Driver is not available for new orders");
        }
        
        order.setDriver(driver);
        driver.setStatus(DriverStatus.BUSY);
        
        Order savedOrder = orderRepository.save(order);
        driverRepository.save(driver);
        
        // Notify user about driver assignment
        notificationService.sendPushNotification(
            order.getUserId(),
            "Driver Assigned",
            driver.getName() + " will deliver your order"
        );
        
        return savedOrder;
    }
    
    @Transactional
    public void updateDriverLocation(String driverId, LocationUpdateDto locationUpdate) {
        Driver driver = driverRepository.findById(driverId)
            .orElseThrow(() -> new RuntimeException("Driver not found"));
        
        driver.updateLocation(
            locationUpdate.getLatitude(),
            locationUpdate.getLongitude(),
            locationUpdate.getAddress()
        );
        
        driverRepository.save(driver);
        
        // Send location update to all orders assigned to this driver
        List<Order> activeOrders = orderRepository.findByDriverIdAndStatusIn(
            driverId, 
            List.of(OrderStatus.OUT_FOR_DELIVERY)
        );
        
        for (Order order : activeOrders) {
            messagingTemplate.convertAndSend(
                "/topic/driver-location/" + order.getId(), 
                driver.getCurrentLocation()
            );
        }
    }
    
    @Transactional
    public Order cancelOrder(String orderId, String reason, String userId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        if (!order.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized to cancel this order");
        }
        
        if (!order.getCanCancel()) {
            throw new RuntimeException("Order cannot be cancelled at this time");
        }
        
        order.cancelOrder(reason);
        
        // Free up driver if assigned
        if (order.getDriver() != null) {
            Driver driver = order.getDriver();
            driver.setStatus(DriverStatus.AVAILABLE);
            driverRepository.save(driver);
        }
        
        Order savedOrder = orderRepository.save(order);
        
        // Send notifications
        notificationService.sendPushNotification(
            userId,
            "Order Cancelled",
            "Your order has been cancelled successfully"
        );
        
        return savedOrder;
    }
    
    @Transactional
    public Order reorderItems(String orderId, String userId) {
        Order originalOrder = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        if (!originalOrder.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized to reorder this order");
        }
        
        // Create new order with same items
        Order newOrder = new Order();
        newOrder.setUserId(userId);
        newOrder.setRestaurant(originalOrder.getRestaurant());
        newOrder.setDeliveryAddress(originalOrder.getDeliveryAddress());
        newOrder.setSpecialInstructions(originalOrder.getSpecialInstructions());
        newOrder.setDeliveryFee(originalOrder.getDeliveryFee());
        
        // Copy items
        for (OrderItem originalItem : originalOrder.getItems()) {
            OrderItem newItem = new OrderItem();
            newItem.setOrder(newOrder);
            newItem.setName(originalItem.getName());
            newItem.setPrice(originalItem.getPrice());
            newItem.setQuantity(originalItem.getQuantity());
            newItem.setSpecialRequests(originalItem.getSpecialRequests());
            newOrder.getItems().add(newItem);
        }
        
        newOrder.setTotalAmount(originalOrder.getTotalAmount());
        newOrder.addStatusHistory(OrderStatus.PENDING, "Order created from reorder");
        
        return orderRepository.save(newOrder);
    }
    
    @Transactional
    public ChatMessage sendChatMessage(String orderId, ChatMessageDto messageDto) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        ChatMessage chatMessage = new ChatMessage();
        chatMessage.setOrder(order);
        chatMessage.setSenderId(messageDto.getSenderId());
        chatMessage.setSenderType(messageDto.getSenderType());
        chatMessage.setMessage(messageDto.getMessage());
        chatMessage.setMessageType(messageDto.getMessageType());
        
        ChatMessage savedMessage = chatMessageRepository.save(chatMessage);
        
        // Send real-time message to all participants
        messagingTemplate.convertAndSend("/topic/chat/" + orderId, savedMessage);
        
        // Send push notification to recipient
        String recipientId = determineRecipient(order, messageDto.getSenderType(), messageDto.getSenderId());
        if (recipientId != null) {
            notificationService.sendPushNotification(
                recipientId,
                "New Message",
                messageDto.getMessage()
            );
        }
        
        return savedMessage;
    }
    
    @Transactional(readOnly = true)
    public List<ChatMessage> getChatMessages(String orderId) {
        return chatMessageRepository.findByOrderIdOrderByTimestampAsc(orderId);
    }
    
    @Transactional
    public void markMessagesAsRead(String orderId, String userId) {
        List<ChatMessage> unreadMessages = chatMessageRepository
            .findByOrderIdAndIsReadFalseAndSenderIdNot(orderId, userId);
        
        for (ChatMessage message : unreadMessages) {
            message.markAsRead();
        }
        
        chatMessageRepository.saveAll(unreadMessages);
    }
    
    @Transactional
    public DeliveryProof createDeliveryProof(String orderId, MultipartFile photo, 
                                           LocationUpdateDto location, String notes, String driverId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        if (!order.getDriver().getId().equals(driverId)) {
            throw new RuntimeException("Unauthorized to create delivery proof for this order");
        }
        
        // Upload photo
        String photoUrl = fileStorageService.storeFile(photo, "delivery-proofs");
        
        DeliveryProof proof = new DeliveryProof();
        proof.setOrder(order);
        proof.setPhoto(photoUrl);
        proof.setDriverId(driverId);
        proof.setNotes(notes);
        
        Location deliveryLocation = new Location();
        deliveryLocation.setLatitude(location.getLatitude());
        deliveryLocation.setLongitude(location.getLongitude());
        deliveryLocation.setAddress(location.getAddress());
        proof.setLocation(deliveryLocation);
        
        DeliveryProof savedProof = deliveryProofRepository.save(proof);
        
        // Update order status to delivered
        updateOrderStatus(orderId, OrderStatus.DELIVERED, "Order delivered with photo proof");
        
        // Send delivery confirmation to user
        notificationService.sendPushNotification(
            order.getUserId(),
            "Order Delivered",
            "Your order has been delivered successfully"
        );
        
        return savedProof;
    }
    
    private void sendStatusUpdateNotification(Order order, OrderStatus previousStatus, OrderStatus newStatus) {
        String title = "Order Update";
        String message = getStatusUpdateMessage(newStatus);
        
        notificationService.sendPushNotification(order.getUserId(), title, message);
        
        // Send SMS for important status updates
        if (newStatus == OrderStatus.OUT_FOR_DELIVERY || newStatus == OrderStatus.DELIVERED) {
            notificationService.sendSMSNotification(order.getUserId(), message);
        }
    }
    
    private String getStatusUpdateMessage(OrderStatus status) {
        return switch (status) {
            case CONFIRMED -> "Your order has been confirmed and sent to the restaurant";
            case IN_PREPARATION -> "The restaurant is preparing your order";
            case READY_FOR_PICKUP -> "Your order is ready for pickup";
            case OUT_FOR_DELIVERY -> "Your order is out for delivery";
            case DELIVERED -> "Your order has been delivered";
            case CANCELLED -> "Your order has been cancelled";
            default -> "Your order status has been updated";
        };
    }
    
    private String determineRecipient(Order order, SenderType senderType, String senderId) {
        return switch (senderType) {
            case USER -> order.getDriver() != null ? order.getDriver().getId() : null;
            case DRIVER -> order.getUserId();
            case ADMIN -> order.getUserId();
            default -> null;
        };
    }
}