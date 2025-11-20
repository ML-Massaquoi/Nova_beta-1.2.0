export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  statusHistory: OrderStatusHistory[];
  totalAmount: number;
  deliveryAddress: DeliveryAddress;
  paymentMethod: string;
  createdAt: Date;
  updatedAt: Date;
  estimatedDeliveryTime?: Date;
  driver?: Driver;
  restaurant: Restaurant;
  specialInstructions?: string;
  promoCode?: string;
  discount?: number;
  deliveryFee: number;
  canCancel: boolean;
  canModify: boolean;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  specialRequests?: string;
  image?: string;
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  IN_PREPARATION = 'in_preparation',
  READY_FOR_PICKUP = 'ready_for_pickup',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

export interface OrderStatusHistory {
  status: OrderStatus;
  timestamp: Date;
  message?: string;
}

export interface Driver {
  id: string;
  name: string;
  photo: string;
  phone: string;
  vehicle: Vehicle;
  currentLocation?: Location;
  rating: number;
  isOnline: boolean;
}

export interface Vehicle {
  type: 'motorcycle' | 'bicycle' | 'car';
  model: string;
  plateNumber: string;
  color: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface DeliveryAddress {
  street: string;
  city: string;
  district: string;
  landmark?: string;
  coordinates: Location;
  instructions?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  phone: string;
  image: string;
  preparationTime: number; // in minutes
}

export interface ChatMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderType: 'user' | 'driver' | 'admin';
  message: string;
  timestamp: Date;
  isRead: boolean;
}

export interface DeliveryProof {
  orderId: string;
  photo: string;
  timestamp: Date;
  location: Location;
  notes?: string;
}