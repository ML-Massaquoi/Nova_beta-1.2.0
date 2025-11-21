import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService, OrderResponse, OrderStatus } from '../../core/services/order.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './order-history.component.html',
  styleUrl: './order-history.component.scss'
})
export class OrderHistoryComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  
  orders = signal<OrderResponse[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading.set(true);
    this.error.set(null);
    
    this.orderService.getMyOrders().subscribe({
      next: (response) => {
        this.orders.set(response.content);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load orders');
        this.isLoading.set(false);
        console.error('Error loading orders:', err);
      }
    });
  }

  cancelOrder(orderId: string): void {
    this.orderService.cancelOrder(orderId, 'Cancelled by user').subscribe({
      next: () => {
        this.loadOrders(); // Reload orders
      },
      error: (err) => {
        console.error('Error cancelling order:', err);
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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
      [OrderStatus.AWAITING_APPROVAL]: 'Awaiting Approval',
      [OrderStatus.APPROVED]: 'Approved',
      [OrderStatus.CONFIRMED]: 'Confirmed',
      [OrderStatus.PREPARING]: 'Preparing',
      [OrderStatus.READY_FOR_PICKUP]: 'Ready',
      [OrderStatus.OUT_FOR_DELIVERY]: 'On the way',
      [OrderStatus.DELIVERED]: 'Delivered',
      [OrderStatus.CANCELLED]: 'Cancelled',
      [OrderStatus.REJECTED]: 'Rejected'
    };
    return labels[status] || status;
  }

  canCancelOrder(status: OrderStatus): boolean {
    return status === OrderStatus.AWAITING_APPROVAL || 
           status === OrderStatus.APPROVED || 
           status === OrderStatus.CONFIRMED;
  }
}