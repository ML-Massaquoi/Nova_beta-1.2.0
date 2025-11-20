package com.nova.backend.notification;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendOrderUpdate(UUID orderId, Object payload) {
        messagingTemplate.convertAndSend("/topic/orders/" + orderId, payload);
    }

    public void sendUserNotification(UUID userId, Object payload) {
        messagingTemplate.convertAndSend("/queue/notifications/" + userId, payload);
    }

    public void sendKitchenUpdate(Object payload) {
        messagingTemplate.convertAndSend("/topic/kitchen-board", payload);
    }
}