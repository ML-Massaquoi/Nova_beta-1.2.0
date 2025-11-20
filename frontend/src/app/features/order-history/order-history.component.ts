import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { OrderTrackingService } from '../../core/services/order-tracking.service';
import { Order, OrderStatus } from '../../core/models/order.model';
import { NleCurrencyPipe } from '../../shared/pipes/currency.pipe';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule, NleCurrencyPipe],
  templateUrl: './order-history.component.html',
  styleUrl: './order-history.component.scss'
})
export class OrderHistoryComponent implements OnInit {
  OrderStatus = OrderStatus;
  
  orders = signal<Order[]>([]);
  loading = signal(true);
  selectedFilter = signal<'all' | 'active' | 'completed' | 'cancelled'>('all');
  
  filteredOrders = computed(() => {
    const allOrders = this.orders();
    const filter = this.selectedFilter();
    
    switch (filter) {
      case 'active':
        return allOrders.filter(order => 
          ![OrderStatus.DELIVERED, OrderStatus.CANCELLED].includes(order.status)
        );
      case 'completed':
        return allOrders.filter(order => order.status === OrderStatus.DELIVERED);
      case 'cancelled':
        return allOrders.filter(order => order.status === OrderStatus.CANCELLED);
      default:
        return allOrders;
    }
  });
  
  activeOrdersCount = computed(() => 
    this.orders().filter(order => 
      ![OrderStatus.DELIVERED, OrderStatus.CANCELLED].includes(order.status)
    ).length
  );

  constructor(
    private orderTrackingService: OrderTrackingService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadOrderHistory();
  }

  loadOrderHistory(): void {
    this.loading.set(true);
    // In a real app, get userId from auth service
    const userId = 'current-user-id';
    
    this.orderTrackingService.getOrderHistory(userId).subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Failed to load order history:', error);
        this.loading.set(false);
      }
    });
  }

  setFilter(filter: 'all' | 'active' | 'completed' | 'cancelled'): void {
    this.selectedFilter.set(filter);
  }

  viewOrder(orderId: string): void {
    this.router.navigate(['/orders', orderId]);
  }

  reorder(order: Order): void {
    this.orderTrackingService.reorder(order.id).subscribe({
      next: (newOrder) => {
        this.router.navigate(['/orders', newOrder.id]);
      },
      error: (error) => {
        console.error('Failed to reorder:', error);
      }
    });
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
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  browseRestaurants(): void {
    this.router.navigate(['/menu']);
  }
}