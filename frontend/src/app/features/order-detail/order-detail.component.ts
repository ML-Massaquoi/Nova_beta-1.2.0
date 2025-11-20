import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderTrackingService } from '../../core/services/order-tracking.service';
import { Order, OrderStatus, ChatMessage } from '../../core/models/order.model';
import { NleCurrencyPipe } from '../../shared/pipes/currency.pipe';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, NleCurrencyPipe],
  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.scss',
})
export class OrderDetailComponent implements OnInit, OnDestroy {
  OrderStatus = OrderStatus;

  order = signal<Order | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  // Chat functionality
  chatMessages = signal<ChatMessage[]>([]);
  newMessage = signal('');
  showChat = signal(false);

  // Computed values
  canCancel = computed(() => {
    const currentOrder = this.order();
    return currentOrder?.canCancel && currentOrder.status === OrderStatus.CONFIRMED;
  });

  canModify = computed(() => {
    const currentOrder = this.order();
    return currentOrder?.canModify && currentOrder.status === OrderStatus.CONFIRMED;
  });

  isActiveOrder = computed(() => {
    const currentOrder = this.order();
    return (
      currentOrder && ![OrderStatus.DELIVERED, OrderStatus.CANCELLED].includes(currentOrder.status)
    );
  });

  estimatedDeliveryTime = computed(() => {
    const currentOrder = this.order();
    if (!currentOrder) return null;

    return this.orderTrackingService.calculateETA(currentOrder);
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderTrackingService: OrderTrackingService
  ) {}

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (orderId) {
      this.loadOrder(orderId);
      this.orderTrackingService.startTracking(orderId);

      // Set up reactive updates using effect or manual polling
      this.setupReactiveUpdates();
    } else {
      this.router.navigate(['/orders']);
    }
  }

  private setupReactiveUpdates(): void {
    // Poll for updates every 5 seconds for active orders
    const updateInterval = setInterval(() => {
      const currentOrder = this.orderTrackingService.currentOrder();
      if (currentOrder) {
        this.order.set(currentOrder);
      }

      const messages = this.orderTrackingService.chatMessages();
      this.chatMessages.set(messages);

      // Stop polling if order is completed
      if (
        currentOrder &&
        [OrderStatus.DELIVERED, OrderStatus.CANCELLED].includes(currentOrder.status)
      ) {
        clearInterval(updateInterval);
      }
    }, 5000);

    // Clean up interval on component destroy
    this.cleanupInterval = updateInterval;
  }

  private cleanupInterval?: any;

  ngOnDestroy(): void {
    this.orderTrackingService.stopTracking();
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }

  loadOrder(orderId: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.orderTrackingService.getOrder(orderId).subscribe({
      next: (order) => {
        this.order.set(order);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Failed to load order:', error);
        this.error.set('Failed to load order details');
        this.loading.set(false);
      },
    });
  }

  cancelOrder(): void {
    const currentOrder = this.order();
    if (!currentOrder || !this.canCancel()) return;

    const reason = prompt('Please provide a reason for cancellation:');
    if (!reason) return;

    this.orderTrackingService.cancelOrder(currentOrder.id, reason).subscribe({
      next: (updatedOrder) => {
        this.order.set(updatedOrder);
      },
      error: (error) => {
        console.error('Failed to cancel order:', error);
        alert('Failed to cancel order. Please try again.');
      },
    });
  }

  reorder(): void {
    const currentOrder = this.order();
    if (!currentOrder) return;

    this.orderTrackingService.reorder(currentOrder.id).subscribe({
      next: (newOrder) => {
        this.router.navigate(['/orders', newOrder.id]);
      },
      error: (error) => {
        console.error('Failed to reorder:', error);
        alert('Failed to create new order. Please try again.');
      },
    });
  }

  toggleChat(): void {
    this.showChat.set(!this.showChat());
  }

  sendMessage(): void {
    const message = this.newMessage().trim();
    const currentOrder = this.order();

    if (!message || !currentOrder) return;

    this.orderTrackingService.sendChatMessage(currentOrder.id, message).subscribe({
      next: (chatMessage) => {
        const currentMessages = this.chatMessages();
        this.chatMessages.set([...currentMessages, chatMessage]);
        this.newMessage.set('');
      },
      error: (error) => {
        console.error('Failed to send message:', error);
      },
    });
  }

  updateNewMessage(value: string): void {
    this.newMessage.set(value);
  }

  getStatusColor(status: OrderStatus): string {
    switch (status) {
      case OrderStatus.CONFIRMED:
      case OrderStatus.IN_PREPARATION:
      case OrderStatus.READY_FOR_PICKUP:
      case OrderStatus.OUT_FOR_DELIVERY:
        return 'primary';
      case OrderStatus.DELIVERED:
        return 'success';
      case OrderStatus.CANCELLED:
        return 'danger';
      default:
        return 'secondary';
    }
  }

  getStatusIcon(status: OrderStatus): string {
    switch (status) {
      case OrderStatus.CONFIRMED:
        return 'check-circle';
      case OrderStatus.IN_PREPARATION:
        return 'chef-hat';
      case OrderStatus.READY_FOR_PICKUP:
        return 'package';
      case OrderStatus.OUT_FOR_DELIVERY:
        return 'truck';
      case OrderStatus.DELIVERED:
        return 'check-circle-2';
      case OrderStatus.CANCELLED:
        return 'x-circle';
      default:
        return 'circle';
    }
  }

  formatStatus(status: OrderStatus): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  }

  goBack(): void {
    this.router.navigate(['/orders']);
  }
}
