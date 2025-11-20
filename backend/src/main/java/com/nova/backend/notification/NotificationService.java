package com.nova.backend.notification;

import java.util.List;

import com.nova.backend.notification.dto.NotificationDto;

public interface NotificationService {
    List<NotificationDto> myNotifications();
    void markRead(java.util.UUID notificationId);
}

