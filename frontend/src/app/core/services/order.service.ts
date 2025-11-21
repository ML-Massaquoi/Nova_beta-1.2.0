import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface CreateOrderRequest {
  items: OrderItemRequest[];
  deliveryAddress: DeliveryAddressRequest;
  instructions?: string;
  paymentMethod?: string;
}

export interface OrderItemRequest {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface DeliveryAddressRequest {
  street: string;
  city: string;
  state: string;
  zipCode?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

export interface OrderResponse {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  items: OrderItemResponse[];
  totalAmount: number;
  deliveryAddress: DeliveryAddressResponse;
  instructions?: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
  estimatedDeliveryMinutes: number;
}

export interface OrderItemResponse {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

export interface DeliveryAddressResponse {
  street: string;
  city: string;
  state: string;
  zipCode?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
  fullAddress: string;
}

export interface OrderTrackingEvent {
  id: string;
  status: OrderStatus;
  message: string;
  latitude?: number;
  longitude?: number;
  etaMinutes?: number;
  createdAt: string;
}

export enum OrderStatus {
  AWAITING_APPROVAL = 'AWAITING_APPROVAL',
  APPROVED = 'APPROVED',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED'
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly apiService = inject(ApiService);

  createOrder(request: CreateOrderRequest): Observable<OrderResponse> {
    return this.apiService.post<OrderResponse>('/orders', request);
  }

  getMyOrders(page: number = 0, size: number = 10): Observable<{ content: OrderResponse[], totalElements: number }> {
    return this.apiService.get<{ content: OrderResponse[], totalElements: number }>('/orders', {
      page,
      size,
      sort: 'createdAt,desc'
    });
  }

  getOrder(orderId: string): Observable<OrderResponse> {
    return this.apiService.get<OrderResponse>(`/orders/${orderId}`);
  }

  cancelOrder(orderId: string, reason: string): Observable<OrderResponse> {
    return this.apiService.post<OrderResponse>(`/orders/${orderId}/cancel`, { reason });
  }

  getOrderTracking(orderId: string): Observable<OrderTrackingEvent[]> {
    return this.apiService.get<OrderTrackingEvent[]>(`/orders/${orderId}/tracking`);
  }

  // Admin methods
  getAllOrders(page: number = 0, size: number = 10): Observable<{ content: OrderResponse[], totalElements: number }> {
    return this.apiService.get<{ content: OrderResponse[], totalElements: number }>('/orders/admin/all', {
      page,
      size,
      sort: 'createdAt,desc'
    });
  }

  getOrdersByStatus(status: OrderStatus, page: number = 0, size: number = 10): Observable<{ content: OrderResponse[], totalElements: number }> {
    return this.apiService.get<{ content: OrderResponse[], totalElements: number }>(`/orders/admin/status/${status}`, {
      page,
      size,
      sort: 'createdAt,desc'
    });
  }

  approveOrder(orderId: string, estimatedMinutes: number, message?: string): Observable<OrderResponse> {
    return this.apiService.post<OrderResponse>(`/orders/${orderId}/approve`, {
      estimatedMinutes,
      message
    });
  }

  rejectOrder(orderId: string, reason: string): Observable<OrderResponse> {
    return this.apiService.post<OrderResponse>(`/orders/${orderId}/reject`, {
      reason
    });
  }

  updateOrderStatusAdmin(orderId: string, status: OrderStatus, message?: string): Observable<OrderResponse> {
    return this.apiService.patch<OrderResponse>(`/orders/${orderId}/admin-status`, {
      status,
      message
    });
  }
}