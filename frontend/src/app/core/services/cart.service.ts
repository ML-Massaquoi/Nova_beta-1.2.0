import { Injectable, signal, computed, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  category?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly _items = signal<CartItem[]>([]);
  
  // Computed values
  readonly items = this._items.asReadonly();
  readonly itemCount = computed(() => 
    this._items().reduce((total, item) => total + item.quantity, 0)
  );
  readonly totalAmount = computed(() => 
    this._items().reduce((total, item) => total + (item.price * item.quantity), 0)
  );
  readonly isEmpty = computed(() => this._items().length === 0);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadCartFromStorage();
    }
  }

  addItem(newItem: Omit<CartItem, 'quantity'> & { quantity?: number }): void {
    const items = this._items();
    const existingItemIndex = items.findIndex(item => item.id === newItem.id);
    
    if (existingItemIndex >= 0) {
      // Update existing item quantity
      const updatedItems = [...items];
      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        quantity: updatedItems[existingItemIndex].quantity + (newItem.quantity || 1)
      };
      this._items.set(updatedItems);
    } else {
      // Add new item
      this._items.set([...items, { ...newItem, quantity: newItem.quantity || 1 }]);
    }
    
    this.saveCartToStorage();
  }

  removeItem(itemId: string): void {
    const items = this._items().filter(item => item.id !== itemId);
    this._items.set(items);
    this.saveCartToStorage();
  }

  updateQuantity(itemId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(itemId);
      return;
    }

    const items = this._items();
    const updatedItems = items.map(item => 
      item.id === itemId ? { ...item, quantity } : item
    );
    this._items.set(updatedItems);
    this.saveCartToStorage();
  }

  updateNotes(itemId: string, notes: string): void {
    const items = this._items();
    const updatedItems = items.map(item => 
      item.id === itemId ? { ...item, notes } : item
    );
    this._items.set(updatedItems);
    this.saveCartToStorage();
  }

  clearCart(): void {
    this._items.set([]);
    this.clearCartStorage();
  }

  private loadCartFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
    try {
      const cartData = localStorage.getItem('nova_cart');
      if (cartData) {
        const items = JSON.parse(cartData);
        this._items.set(items);
      }
    } catch (error) {
      console.error('Error loading cart from storage:', error);
    }
  }

  private saveCartToStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
    try {
      localStorage.setItem('nova_cart', JSON.stringify(this._items()));
    } catch (error) {
      console.error('Error saving cart to storage:', error);
    }
  }

  private clearCartStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
    localStorage.removeItem('nova_cart');
  }

  // Utility methods
  getItem(itemId: string): CartItem | undefined {
    return this._items().find(item => item.id === itemId);
  }

  hasItem(itemId: string): boolean {
    return this._items().some(item => item.id === itemId);
  }

  getItemQuantity(itemId: string): number {
    const item = this.getItem(itemId);
    return item ? item.quantity : 0;
  }
}