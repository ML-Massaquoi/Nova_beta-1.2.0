import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface NotificationPreferences {
  pushNotifications: boolean;
  smsAlerts: boolean;
  emailUpdates: boolean;
  orderStatusUpdates: boolean;
  promotionalOffers: boolean;
}

export interface PushNotification {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly apiUrl = 'http://localhost:8080/api';
  private swRegistration: ServiceWorkerRegistration | null = null;

  constructor(private http: HttpClient) {
    this.initializeServiceWorker();
  }

  // Initialize service worker for push notifications
  private async initializeServiceWorker(): Promise<void> {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        this.swRegistration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered successfully');
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }

  // Request notification permission
  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  // Subscribe to push notifications
  async subscribeToPushNotifications(userId: string): Promise<boolean> {
    if (!this.swRegistration) {
      console.error('Service Worker not registered');
      return false;
    }

    try {
      const subscription = await this.swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(
          'BEl62iUYgUivxIkv69yViEuiBIa40HI80NM9f53NlqKOYWXvTBHm4bjyPjs_-AoIhfAE2Ew1w5dQj4_QFayVDnM' // Demo VAPID public key
        )
      });

      // Send subscription to backend
      await this.http.post(`${this.apiUrl}/users/${userId}/push-subscription`, {
        subscription: subscription.toJSON()
      }).toPromise();

      return true;
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
      return false;
    }
  }

  // Show local notification
  showNotification(notification: PushNotification): void {
    if (Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.body,
        icon: notification.icon || '/assets/icons/icon-192x192.png',
        badge: notification.badge || '/assets/icons/badge-72x72.png',
        data: notification.data,
        requireInteraction: true
      });
    }
  }

  // Get user notification preferences
  getNotificationPreferences(userId: string): Observable<NotificationPreferences> {
    return this.http.get<NotificationPreferences>(`${this.apiUrl}/users/${userId}/notification-preferences`);
  }

  // Update notification preferences
  updateNotificationPreferences(userId: string, preferences: NotificationPreferences): Observable<NotificationPreferences> {
    return this.http.put<NotificationPreferences>(`${this.apiUrl}/users/${userId}/notification-preferences`, preferences);
  }

  // Send SMS notification (backend handles actual SMS sending)
  sendSMSNotification(userId: string, message: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/notifications/sms`, {
      userId,
      message
    });
  }

  // Send email notification
  sendEmailNotification(userId: string, subject: string, message: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/notifications/email`, {
      userId,
      subject,
      message
    });
  }

  // Utility function to convert VAPID key
  private urlBase64ToUint8Array(base64String: string): ArrayBuffer {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray.buffer;
  }
}