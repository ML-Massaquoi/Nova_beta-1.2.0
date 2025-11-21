import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrderService, OrderResponse, OrderStatus } from '../../core/services/order.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, IconComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  
  orders = signal<OrderResponse[]>([]);
  filteredOrders = signal<OrderResponse[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);
  selectedStatus = signal<OrderStatus | 'ALL'>('ALL');
  
  readonly OrderStatus = OrderStatus;
  
  // Helper methods for template
  getAwaitingApprovalCount(): number {
    return this.orders().filter(o => o.status === OrderStatus.AWAITING_APPROVAL).length;
  }
  
  getPreparingCount(): number {
    return this.orders().filter(o => o.status === OrderStatus.PREPARING).length;
  }
  
  getOutForDeliveryCount(): number {
    return this.orders().filter(o => o.status === OrderStatus.OUT_FOR_DELIVERY).length;
  }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading.set(true);
    this.error.set(null);
    
    this.orderService.getAllOrders().subscribe({
      next: (response) => {
        this.orders.set(response.content);
        this.filterOrders();
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load orders');
        this.isLoading.set(false);
        console.error('Error loading orders:', err);
      }
    });
  }

  filterOrders(): void {
    const status = this.selectedStatus();
    const allOrders = this.orders();
    
    if (status === 'ALL') {
      this.filteredOrders.set(allOrders);
    } else {
      this.filteredOrders.set(allOrders.filter(order => order.status === status));
    }
  }

  onStatusFilterChange(status: string): void {
    this.selectedStatus.set(status as OrderStatus | 'ALL');
    this.filterOrders();
  }

  approveOrder(orderId: string): void {
    const estimatedMinutes = 30; // Default estimation
    
    this.orderService.approveOrder(orderId, estimatedMinutes, 'Order approved - preparation will begin shortly').subscribe({
      next: (updatedOrder) => {
        this.updateOrderInList(updatedOrder);
      },
      error: (err) => {
        console.error('Error approving order:', err);
      }
    });
  }

  rejectOrder(orderId: string): void {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;
    
    this.orderService.rejectOrder(orderId, reason).subscribe({
      next: (updatedOrder) => {
        this.updateOrderInList(updatedOrder);
      },
      error: (err) => {
        console.error('Error rejecting order:', err);
      }
    });
  }

  updateOrderStatus(orderId: string, status: OrderStatus): void {
    let message = '';
    
    switch (status) {
      case OrderStatus.CONFIRMED:
        message = 'Order confirmed - preparation starting';
        break;
      case OrderStatus.PREPARING:
        message = 'Order is being prepared';
        break;
      case OrderStatus.READY_FOR_PICKUP:
        message = 'Order is ready for pickup';
        break;
      case OrderStatus.OUT_FOR_DELIVERY:
        message = 'Order is out for delivery';
        break;
      case OrderStatus.DELIVERED:
        message = 'Order has been delivered';
        break;
      default:
        message = `Status updated to ${status}`;
    }
    
    this.orderService.updateOrderStatusAdmin(orderId, status, message).subscribe({
      next: (updatedOrder) => {
        this.updateOrderInList(updatedOrder);
      },
      error: (err) => {
        console.error('Error updating order status:', err);
      }
    });
  }

  private updateOrderInList(updatedOrder: OrderResponse): void {
    const orders = this.orders();
    const index = orders.findIndex(order => order.id === updatedOrder.id);
    if (index !== -1) {
      orders[index] = updatedOrder;
      this.orders.set([...orders]);
      this.filterOrders();
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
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
      [OrderStatus.OUT_FOR_DELIVERY]: 'Out for Delivery',
      [OrderStatus.DELIVERED]: 'Delivered',
      [OrderStatus.CANCELLED]: 'Cancelled',
      [OrderStatus.REJECTED]: 'Rejected'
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
      [OrderStatus.CANCELLED]: 'secondary',
      [OrderStatus.REJECTED]: 'danger'
    };
    return colors[status] || 'secondary';
  }

  canApprove(status: OrderStatus): boolean {
    return status === OrderStatus.AWAITING_APPROVAL;
  }

  canReject(status: OrderStatus): boolean {
    return status === OrderStatus.AWAITING_APPROVAL;
  }

  canUpdateStatus(status: OrderStatus): boolean {
    return status !== OrderStatus.DELIVERED && 
           status !== OrderStatus.CANCELLED && 
           status !== OrderStatus.REJECTED;
  }

  getNextStatus(currentStatus: OrderStatus): OrderStatus | null {
    const statusFlow: Record<OrderStatus, OrderStatus | null> = {
      [OrderStatus.AWAITING_APPROVAL]: OrderStatus.APPROVED,
      [OrderStatus.APPROVED]: OrderStatus.CONFIRMED,
      [OrderStatus.CONFIRMED]: OrderStatus.PREPARING,
      [OrderStatus.PREPARING]: OrderStatus.READY_FOR_PICKUP,
      [OrderStatus.READY_FOR_PICKUP]: OrderStatus.OUT_FOR_DELIVERY,
      [OrderStatus.OUT_FOR_DELIVERY]: OrderStatus.DELIVERED,
      [OrderStatus.DELIVERED]: null,
      [OrderStatus.CANCELLED]: null,
      [OrderStatus.REJECTED]: null
    };
    
    return statusFlow[currentStatus] || null;
  }
}