import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { OrderService, OrderResponse, OrderTrackingEvent, OrderStatus } from '../../core/services/order.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-order-tracking',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './order-tracking.component.html',
  styleUrl: './order-tracking.component.scss'
})
export class OrderTrackingComponent implements OnInit {
  readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly orderService = inject(OrderService);
  
  order = signal<OrderResponse | null>(null);
  trackingEvents = signal<OrderTrackingEvent[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (orderId) {
      this.loadOrderAndTracking(orderId);
    } else {
      this.router.navigate(['/orders']);
    }
  }

  loadOrderAndTracking(orderId: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    
    // Load order details and tracking events
    Promise.all([
      this.orderService.getOrder(orderId).toPromise(),
      this.orderService.getOrderTracking(orderId).toPromise()
    ]).then(([order, tracking]) => {
      this.order.set(order!);
      this.trackingEvents.set(tracking!);
      this.isLoading.set(false);
    }).catch(err => {
      this.error.set('Failed to load order tracking information');
      this.isLoading.set(false);
      console.error('Error loading order tracking:', err);
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatTime(dateString: string): string {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusLabel(status: OrderStatus): string {
    const labels: Record<OrderStatus, string> = {
      [OrderStatus.AWAITING_APPROVAL]: 'Awaiting Restaurant Approval',
      [OrderStatus.APPROVED]: 'Approved by Restaurant',
      [OrderStatus.CONFIRMED]: 'Order Confirmed',
      [OrderStatus.PREPARING]: 'Preparing Your Order',
      [OrderStatus.READY_FOR_PICKUP]: 'Ready for Pickup',
      [OrderStatus.OUT_FOR_DELIVERY]: 'Out for Delivery',
      [OrderStatus.DELIVERED]: 'Delivered',
      [OrderStatus.CANCELLED]: 'Cancelled',
      [OrderStatus.REJECTED]: 'Rejected by Restaurant'
    };
    return labels[status] || status;
  }

  getStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      'AWAITING_APPROVAL': 'clock',
      'APPROVED': 'check-circle',
      'CONFIRMED': 'check-circle',
      'PREPARING': 'chef-hat',
      'READY_FOR_PICKUP': 'package',
      'OUT_FOR_DELIVERY': 'truck',
      'DELIVERED': 'check-circle-2',
      'CANCELLED': 'x-circle',
      'REJECTED': 'x-circle'
    };
    return icons[status] || 'circle';
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'AWAITING_APPROVAL': 'warning',
      'APPROVED': 'info',
      'CONFIRMED': 'info',
      'PREPARING': 'warning',
      'READY_FOR_PICKUP': 'success',
      'OUT_FOR_DELIVERY': 'primary',
      'DELIVERED': 'success',
      'CANCELLED': 'danger',
      'REJECTED': 'danger'
    };
    return colors[status] || 'secondary';
  }

  getCurrentStep(): number {
    const order = this.order();
    if (!order) return 0;

    const statusOrder = [
      OrderStatus.AWAITING_APPROVAL,
      OrderStatus.APPROVED,
      OrderStatus.CONFIRMED,
      OrderStatus.PREPARING,
      OrderStatus.READY_FOR_PICKUP,
      OrderStatus.OUT_FOR_DELIVERY,
      OrderStatus.DELIVERED
    ];

    const currentIndex = statusOrder.indexOf(order.status);
    return currentIndex >= 0 ? currentIndex + 1 : 0;
  }

  getTotalSteps(): number {
    return 7; // Total number of steps in the order process
  }

  goBack(): void {
    const orderId = this.order()?.id;
    if (orderId) {
      this.router.navigate(['/orders', orderId]);
    } else {
      this.router.navigate(['/orders']);
    }
  }
}