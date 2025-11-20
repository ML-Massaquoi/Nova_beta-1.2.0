import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderTrackingService } from '../../core/services/order-tracking.service';
import { NotificationService } from '../../core/services/notification.service';
import { CurrencyService } from '../../core/services/currency.service';
import { Order, OrderStatus, ChatMessage, Driver } from '../../core/models/order.model';

@Component({
  selector: 'app-order-tracking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-tracking.component.html',
  styleUrls: ['./order-tracking.component.scss']
})
export class OrderTrackingComponent implements OnInit, OnDestroy {
  // Signals for reactive state
  private showChatSignal = signal(false);
  private newMessageSignal = signal('');
  private mapLoadedSignal = signal(false);
  private showCancelDialogSignal = signal(false);
  private cancelReasonSignal = signal('');
  
  // Computed properties
  showChat = this.showChatSignal.asReadonly();
  newMessage = this.newMessageSignal.asReadonly();
  mapLoaded = this.mapLoadedSignal.asReadonly();
  showCancelDialog = this.showCancelDialogSignal.asReadonly();
  cancelReason = this.cancelReasonSignal.asReadonly();
  
  // Status steps for progress display
  statusSteps = [
    { status: OrderStatus.CONFIRMED, label: 'Order Confirmed', icon: 'check-circle' },
    { status: OrderStatus.IN_PREPARATION, label: 'Being Prepared', icon: 'clock' },
    { status: OrderStatus.READY_FOR_PICKUP, label: 'Ready for Pickup', icon: 'package' },
    { status: OrderStatus.OUT_FOR_DELIVERY, label: 'Out for Delivery', icon: 'truck' },
    { status: OrderStatus.DELIVERED, label: 'Delivered', icon: 'check-circle-2' }
  ];
  
  // Order status enum for template
  OrderStatus = OrderStatus;
  
  // Map reference
  private map: any;
  private driverMarker: any;
  private destinationMarker: any;
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public orderTrackingService: OrderTrackingService,
    private notificationService: NotificationService,
    public currencyService: CurrencyService
  ) {}

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (orderId) {
      this.orderTrackingService.startTracking(orderId);
      this.initializeMap();
    }
  }

  ngOnDestroy(): void {
    this.orderTrackingService.stopTracking();
  }

  // Get status progress percentage
  getStatusProgress(): number {
    const order = this.orderTrackingService.currentOrder();
    if (!order) return 0;
    
    const statusOrder = [
      OrderStatus.CONFIRMED,
      OrderStatus.IN_PREPARATION,
      OrderStatus.READY_FOR_PICKUP,
      OrderStatus.OUT_FOR_DELIVERY,
      OrderStatus.DELIVERED
    ];
    
    const currentIndex = statusOrder.indexOf(order.status);
    return currentIndex >= 0 ? ((currentIndex + 1) / statusOrder.length) * 100 : 0;
  }

  // Get status display text
  getStatusText(status: OrderStatus): string {
    const statusTexts: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'Order Pending',
      [OrderStatus.CONFIRMED]: 'Order Confirmed',
      [OrderStatus.IN_PREPARATION]: 'Being Prepared',
      [OrderStatus.READY_FOR_PICKUP]: 'Ready for Pickup',
      [OrderStatus.OUT_FOR_DELIVERY]: 'Out for Delivery',
      [OrderStatus.DELIVERED]: 'Delivered',
      [OrderStatus.CANCELLED]: 'Cancelled'
    };
    return statusTexts[status] || status;
  }

  // Get status icon
  getStatusIcon(status: OrderStatus): string {
    const statusIcons: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'clock',
      [OrderStatus.CONFIRMED]: 'check-circle',
      [OrderStatus.IN_PREPARATION]: 'clock',
      [OrderStatus.READY_FOR_PICKUP]: 'package',
      [OrderStatus.OUT_FOR_DELIVERY]: 'truck',
      [OrderStatus.DELIVERED]: 'check-circle-2',
      [OrderStatus.CANCELLED]: 'x-circle'
    };
    return statusIcons[status] || 'circle';
  }

  // Initialize map for driver tracking
  private async initializeMap(): Promise<void> {
    try {
      // Load Leaflet dynamically
      const L = await import('leaflet');
      
      this.map = L.map('delivery-map').setView([8.4606, -11.7799], 13); // Freetown coordinates
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(this.map);
      
      this.mapLoadedSignal.set(true);
      this.updateMapMarkers();
      
    } catch (error) {
      console.error('Failed to load map:', error);
    }
  }

  // Update map markers for driver and destination
  private updateMapMarkers(): void {
    if (!this.map) return;
    
    const order = this.orderTrackingService.currentOrder();
    const driverLocation = this.orderTrackingService.driverLocation();
    
    if (order?.deliveryAddress.coordinates) {
      // Add/update destination marker
      if (this.destinationMarker) {
        this.map.removeLayer(this.destinationMarker);
      }
      
      const L = (window as any).L;
      this.destinationMarker = L.marker([
        order.deliveryAddress.coordinates.latitude,
        order.deliveryAddress.coordinates.longitude
      ]).addTo(this.map)
        .bindPopup('Delivery Address')
        .openPopup();
    }
    
    if (driverLocation && order?.status === OrderStatus.OUT_FOR_DELIVERY) {
      // Add/update driver marker
      if (this.driverMarker) {
        this.map.removeLayer(this.driverMarker);
      }
      
      const L = (window as any).L;
      const driverIcon = L.divIcon({
        html: '<div class="driver-marker">🏍️</div>',
        className: 'custom-div-icon',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });
      
      this.driverMarker = L.marker([
        driverLocation.latitude,
        driverLocation.longitude
      ], { icon: driverIcon }).addTo(this.map)
        .bindPopup(`${order.driver?.name} - On the way!`);
      
      // Fit map to show both markers
      if (this.destinationMarker) {
        const group = L.featureGroup([this.driverMarker, this.destinationMarker]);
        this.map.fitBounds(group.getBounds().pad(0.1));
      }
    }
  }

  // Calculate ETA
  getETA(): string {
    const order = this.orderTrackingService.currentOrder();
    if (!order) return '';
    
    const eta = this.orderTrackingService.calculateETA(order);
    if (!eta) return 'Calculating...';
    
    const now = new Date();
    const diffMinutes = Math.round((eta.getTime() - now.getTime()) / (1000 * 60));
    
    if (diffMinutes <= 0) return 'Arriving now';
    if (diffMinutes < 60) return `${diffMinutes} min`;
    
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return `${hours}h ${minutes}m`;
  }





  // Toggle chat
  toggleChat(): void {
    this.showChatSignal.set(!this.showChatSignal());
    if (this.showChatSignal()) {
      this.markMessagesAsRead();
    }
  }

  // Send chat message
  async sendMessage(): Promise<void> {
    const message = this.newMessageSignal().trim();
    const order = this.orderTrackingService.currentOrder();
    
    if (!message || !order) return;
    
    try {
      await this.orderTrackingService.sendChatMessage(order.id, message).toPromise();
      this.newMessageSignal.set('');
      // Reload messages
      this.orderTrackingService.loadChatMessages(order.id);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  }

  // Mark messages as read
  private async markMessagesAsRead(): Promise<void> {
    const order = this.orderTrackingService.currentOrder();
    if (!order) return;
    
    try {
      await this.orderTrackingService.markMessagesAsRead(order.id).toPromise();
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
    }
  }

  // Update new message
  updateNewMessage(value: string): void {
    this.newMessageSignal.set(value);
  }

  // Update cancel reason
  updateCancelReason(value: string): void {
    this.cancelReasonSignal.set(value);
  }

  // Show cancel order dialog
  showCancelOrderDialog(): void {
    this.showCancelDialogSignal.set(true);
  }

  // Close cancel dialog
  closeCancelDialog(): void {
    this.showCancelDialogSignal.set(false);
    this.cancelReasonSignal.set('');
  }

  // Check if order can be cancelled
  canCancel(): boolean {
    const order = this.orderTrackingService.currentOrder();
    return !!(order?.canCancel && order.status === OrderStatus.CONFIRMED);
  }

  // Get current order
  currentOrder = () => this.orderTrackingService.currentOrder();
  
  // Get driver location
  driverLocation = () => this.orderTrackingService.driverLocation();
  
  // Get chat messages
  chatMessages = () => this.orderTrackingService.chatMessages();

  // Get estimated delivery time
  estimatedDeliveryTime(): Date | null {
    const order = this.orderTrackingService.currentOrder();
    return order ? this.orderTrackingService.calculateETA(order) : null;
  }

  // Format time remaining
  formatTimeRemaining(): string {
    const eta = this.estimatedDeliveryTime();
    if (!eta) return 'Calculating...';
    
    const now = new Date();
    const diffMinutes = Math.round((eta.getTime() - now.getTime()) / (1000 * 60));
    
    if (diffMinutes <= 0) return 'Arriving now';
    if (diffMinutes < 60) return `${diffMinutes} minutes`;
    
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return `${hours}h ${minutes}m`;
  }

  // Get status message
  getStatusMessage(): string {
    const order = this.orderTrackingService.currentOrder();
    if (!order) return '';
    
    const statusMessages: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'Your order is being processed',
      [OrderStatus.CONFIRMED]: 'Your order has been confirmed!',
      [OrderStatus.IN_PREPARATION]: 'Your food is being prepared',
      [OrderStatus.READY_FOR_PICKUP]: 'Your order is ready for pickup',
      [OrderStatus.OUT_FOR_DELIVERY]: 'Your order is on the way!',
      [OrderStatus.DELIVERED]: 'Your order has been delivered',
      [OrderStatus.CANCELLED]: 'Your order was cancelled'
    };
    
    return statusMessages[order.status] || 'Order status updated';
  }

  // Get step class for progress display
  getStepClass(index: number): string {
    const order = this.orderTrackingService.currentOrder();
    if (!order) return 'pending';
    
    const currentIndex = this.statusSteps.findIndex(step => step.status === order.status);
    
    if (index < currentIndex) return 'completed';
    if (index === currentIndex) return 'active';
    return 'pending';
  }

  // Reorder items
  async reorderItems(): Promise<void> {
    const order = this.orderTrackingService.currentOrder();
    if (!order) return;
    
    try {
      const newOrder = await this.orderTrackingService.reorder(order.id).toPromise();
      if (newOrder) {
        this.router.navigate(['/orders', newOrder.id]);
      }
    } catch (error) {
      console.error('Failed to reorder:', error);
    }
  }

  // Cancel order with reason
  async cancelOrder(): Promise<void> {
    const order = this.orderTrackingService.currentOrder();
    const reason = this.cancelReasonSignal();
    
    if (!order || !reason.trim()) return;
    
    try {
      await this.orderTrackingService.cancelOrder(order.id, reason).toPromise();
      this.closeCancelDialog();
      this.notificationService.showNotification({
        title: 'Order Cancelled',
        body: 'Your order has been cancelled successfully.'
      });
    } catch (error) {
      console.error('Failed to cancel order:', error);
    }
  }

  // Call driver
  callDriver(): void {
    const order = this.orderTrackingService.currentOrder();
    if (order?.driver?.phone) {
      window.open(`tel:${order.driver.phone}`);
    }
  }

  // Get unread message count
  getUnreadMessageCount(): number {
    const messages = this.orderTrackingService.chatMessages();
    return messages.filter(msg => !msg.isRead && msg.senderType !== 'user').length;
  }

  // Format message time
  formatMessageTime(timestamp: Date): string {
    const now = new Date();
    const messageTime = new Date(timestamp);
    const diffMinutes = Math.round((now.getTime() - messageTime.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return messageTime.toLocaleDateString();
  }
}