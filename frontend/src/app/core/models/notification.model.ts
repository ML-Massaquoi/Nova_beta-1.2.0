export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'ORDER_UPDATE' | 'PROMOTION' | 'SYSTEM' | 'PAYMENT';
  readAt?: string;
  createdAt: string;
  actionUrl?: string;
}