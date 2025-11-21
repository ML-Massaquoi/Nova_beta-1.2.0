package com.nova.backend.service;

import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    
    public void sendNotification(String userId, String message) {
        // TODO: Implement notification sending logic
        System.out.println("Sending notification to user " + userId + ": " + message);
    }
    
    public void sendEmailNotification(String email, String subject, String message) {
        // TODO: Implement email notification logic
        System.out.println("Sending email to " + email + " - Subject: " + subject);
    }
}