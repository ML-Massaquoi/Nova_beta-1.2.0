import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { OrderService, OrderResponse, OrderStatus } from '../../core/services/order.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.scss'
})
export class OrderDetailComponent implements OnInit {
  readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly orderService = inject(OrderService);
  
  order = signal<OrderResponse | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('id');
    if (orderId) {
      this.loadOrder(orderId);
    } else {
      this.router.navigate(['/orders']);
    }
  }

  loadOrder(orderId: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    
    this.orderService.getOrder(orderId).subscribe({
      next: (order) => {
        this.order.set(order);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load order details');
        this.isLoading.set(false);
        console.error('Error loading order:', err);
      }
    });
  }

  cancelOrder(): void {
    const order = this.order();
    if (!order || !this.canCancelOrder(order.status)) return;

    this.orderService.cancelOrder(order.id, 'Cancelled by user').subscribe({
      next: (updatedOrder) => {
        this.order.set(updatedOrder);
      },
      error: (err) => {
        console.error('Error cancelling order:', err);
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatPrice(price: number): string {
    return price.toLocaleString();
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

  getStatusColor(status: OrderStatus): string {
    const colors: Record<OrderStatus, string> = {
      [OrderStatus.AWAITING_APPROVAL]: 'warning',
      [OrderStatus.APPROVED]: 'info',
      [OrderStatus.CONFIRMED]: 'info',
      [OrderStatus.PREPARING]: 'warning',
      [OrderStatus.READY_FOR_PICKUP]: 'success',
      [OrderStatus.OUT_FOR_DELIVERY]: 'primary',
      [OrderStatus.DELIVERED]: 'success',
      [OrderStatus.CANCELLED]: 'danger',
      [OrderStatus.REJECTED]: 'danger'
    };
    return colors[status] || 'secondary';
  }

  canCancelOrder(status: OrderStatus): boolean {
    return status === OrderStatus.AWAITING_APPROVAL || 
           status === OrderStatus.APPROVED || 
           status === OrderStatus.CONFIRMED;
  }

  goBack(): void {
    this.router.navigate(['/orders']);
  }
}