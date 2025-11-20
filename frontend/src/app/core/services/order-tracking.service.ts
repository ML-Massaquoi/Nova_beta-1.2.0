import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, interval, switchMap, takeWhile } from 'rxjs';
import { Order, OrderStatus, Location, ChatMessage, DeliveryProof } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderTrackingService {
  private readonly apiUrl = 'http://localhost:8080/api';
  
  // Reactive signals for order tracking
  private currentOrderSignal = signal<Order | null>(null);
  private driverLocationSignal = signal<Location | null>(null);
  private chatMessagesSignal = signal<ChatMessage[]>([]);
  
  // Computed values
  currentOrder = this.currentOrderSignal.asReadonly();
  driverLocation = this.driverLocationSignal.asReadonly();
  chatMessages = this.chatMessagesSignal.asReadonly();
  
  isOrderActive = computed(() => {
    const order = this.currentOrderSignal();
    return !!(order && ![OrderStatus.DELIVERED, OrderStatus.CANCELLED].includes(order.status));
  });
  
  canCancelOrder = computed(() => {
    const order = this.currentOrderSignal();
    return order?.canCancel && order.status === OrderStatus.CONFIRMED;
  });
  
  canModifyOrder = computed(() => {
    const order = this.currentOrderSignal();
    return order?.canModify && order.status === OrderStatus.CONFIRMED;
  });

  constructor(private http: HttpClient) {}

  // Start tracking an order
  startTracking(orderId: string): void {
    this.getOrder(orderId).subscribe(order => {
      this.currentOrderSignal.set(order);
      this.startRealTimeUpdates(orderId);
      this.loadChatMessages(orderId);
    });
  }

  // Stop tracking current order
  stopTracking(): void {
    this.currentOrderSignal.set(null);
    this.driverLocationSignal.set(null);
    this.chatMessagesSignal.set([]);
  }

  // Get order details
  getOrder(orderId: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/orders/${orderId}`);
  }

  // Get user's order history
  getOrderHistory(userId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/users/${userId}/orders`);
  }

  // Start real-time updates for order status and driver location
  private startRealTimeUpdates(orderId: string): void {
    interval(5000) // Poll every 5 seconds
      .pipe(
        switchMap(() => this.getOrder(orderId)),
        takeWhile(() => this.isOrderActive())
      )
      .subscribe(order => {
        this.currentOrderSignal.set(order);
        
        // Update driver location if order is out for delivery
        if (order.status === OrderStatus.OUT_FOR_DELIVERY && order.driver) {
          this.updateDriverLocation(order.driver.id);
        }
      });
  }

  // Update driver location
  private updateDriverLocation(driverId: string): void {
    this.http.get<Location>(`${this.apiUrl}/drivers/${driverId}/location`)
      .subscribe(location => {
        this.driverLocationSignal.set(location);
      });
  }

  // Cancel order
  cancelOrder(orderId: string, reason: string): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/orders/${orderId}/cancel`, { reason });
  }

  // Modify order (within allowed window)
  modifyOrder(orderId: string, modifications: any): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/orders/${orderId}/modify`, modifications);
  }

  // Reorder from previous order
  reorder(orderId: string): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/orders/${orderId}/reorder`, {});
  }

  // Chat functionality
  loadChatMessages(orderId: string): void {
    this.http.get<ChatMessage[]>(`${this.apiUrl}/orders/${orderId}/chat`)
      .subscribe(messages => {
        this.chatMessagesSignal.set(messages);
      });
  }

  sendChatMessage(orderId: string, message: string): Observable<ChatMessage> {
    const chatMessage = {
      orderId,
      message,
      senderType: 'user'
    };
    
    return this.http.post<ChatMessage>(`${this.apiUrl}/orders/${orderId}/chat`, chatMessage);
  }

  // Mark messages as read
  markMessagesAsRead(orderId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/orders/${orderId}/chat/mark-read`, {});
  }

  // Get delivery proof
  getDeliveryProof(orderId: string): Observable<DeliveryProof> {
    return this.http.get<DeliveryProof>(`${this.apiUrl}/orders/${orderId}/delivery-proof`);
  }

  // Calculate estimated delivery time
  calculateETA(order: Order): Date | null {
    if (!order.driver?.currentLocation || !order.deliveryAddress.coordinates) {
      return null;
    }

    // Simple ETA calculation (in real app, use proper routing service)
    const distance = this.calculateDistance(
      order.driver.currentLocation,
      order.deliveryAddress.coordinates
    );
    
    const averageSpeed = 25; // km/h average delivery speed
    const etaMinutes = (distance / averageSpeed) * 60;
    
    return new Date(Date.now() + etaMinutes * 60 * 1000);
  }

  // Calculate distance between two points (Haversine formula)
  private calculateDistance(point1: Location, point2: Location): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(point2.latitude - point1.latitude);
    const dLon = this.toRadians(point2.longitude - point1.longitude);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(point1.latitude)) * 
              Math.cos(this.toRadians(point2.latitude)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}