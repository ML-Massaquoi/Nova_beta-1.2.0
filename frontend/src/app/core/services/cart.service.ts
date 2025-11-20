import { Injectable, signal, computed } from '@angular/core';
import { CurrencyService } from './currency.service';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  restaurant: string;
  imageUrl: string;
  specialInstructions?: string;
  isVegetarian: boolean;
  isSpicy: boolean;
}

export interface CartSummary {
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  itemCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly _items = signal<CartItem[]>([]);
  private readonly _deliveryAddress = signal<string>('');
  private readonly _specialInstructions = signal<string>('');
  private readonly _promoCode = signal<string>('');

  // Computed values
  public readonly items = this._items.asReadonly();
  public readonly deliveryAddress = this._deliveryAddress.asReadonly();
  public readonly specialInstructions = this._specialInstructions.asReadonly();
  public readonly promoCode = this._promoCode.asReadonly();

  public readonly itemCount = computed(() => 
    this._items().reduce((sum, item) => sum + item.quantity, 0)
  );

  public readonly subtotal = computed(() =>
    this._items().reduce((sum, item) => sum + (item.price * item.quantity), 0)
  );

  public readonly summary = computed((): CartSummary => {
    const subtotal = this.subtotal();
    const itemCount = this.itemCount();
    
    // Calculate delivery fee (free for orders over NLE 50,000)
    const deliveryFee = subtotal >= 50000 ? 0 : 5000;
    
    // Calculate discount based on promo code
    let discount = 0;
    const promoCode = this._promoCode();
    if (promoCode === 'WELCOME10') {
      discount = subtotal * 0.1; // 10% discount
    } else if (promoCode === 'FREETOWN20') {
      discount = subtotal * 0.2; // 20% discount
    }

    // Calculate tax (15% GST)
    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * 0.15;

    const total = subtotal + deliveryFee + tax - discount;

    return {
      subtotal,
      deliveryFee,
      tax,
      discount,
      total,
      itemCount
    };
  });

  constructor(private currencyService: CurrencyService) {
    // Load cart from localStorage on initialization
    this.loadCartFromStorage();
  }

  addItem(item: Omit<CartItem, 'quantity'>): void {
    const currentItems = this._items();
    const existingItemIndex = currentItems.findIndex(cartItem => cartItem.id === item.id);

    if (existingItemIndex >= 0) {
      // Update quantity of existing item
      const updatedItems = [...currentItems];
      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        quantity: updatedItems[existingItemIndex].quantity + 1
      };
      this._items.set(updatedItems);
    } else {
      // Add new item
      this._items.set([...currentItems, { ...item, quantity: 1 }]);
    }

    this.saveCartToStorage();
  }

  removeItem(itemId: string): void {
    const currentItems = this._items();
    const existingItemIndex = currentItems.findIndex(item => item.id === itemId);

    if (existingItemIndex >= 0) {
      const updatedItems = [...currentItems];
      if (updatedItems[existingItemIndex].quantity > 1) {
        // Decrease quantity
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity - 1
        };
      } else {
        // Remove item completely
        updatedItems.splice(existingItemIndex, 1);
      }
      this._items.set(updatedItems);
      this.saveCartToStorage();
    }
  }

  updateItemQuantity(itemId: string, quantity: number): void {
    if (quantity <= 0) {
      this.deleteItem(itemId);
      return;
    }

    const currentItems = this._items();
    const existingItemIndex = currentItems.findIndex(item => item.id === itemId);

    if (existingItemIndex >= 0) {
      const updatedItems = [...currentItems];
      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        quantity
      };
      this._items.set(updatedItems);
      this.saveCartToStorage();
    }
  }

  deleteItem(itemId: string): void {
    const currentItems = this._items();
    const filteredItems = currentItems.filter(item => item.id !== itemId);
    this._items.set(filteredItems);
    this.saveCartToStorage();
  }

  updateItemInstructions(itemId: string, instructions: string): void {
    const currentItems = this._items();
    const existingItemIndex = currentItems.findIndex(item => item.id === itemId);

    if (existingItemIndex >= 0) {
      const updatedItems = [...currentItems];
      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        specialInstructions: instructions
      };
      this._items.set(updatedItems);
      this.saveCartToStorage();
    }
  }

  setDeliveryAddress(address: string): void {
    this._deliveryAddress.set(address);
    this.saveCartToStorage();
  }

  setSpecialInstructions(instructions: string): void {
    this._specialInstructions.set(instructions);
    this.saveCartToStorage();
  }

  applyPromoCode(code: string): boolean {
    const validCodes = ['WELCOME10', 'FREETOWN20', 'STUDENT15'];
    if (validCodes.includes(code.toUpperCase())) {
      this._promoCode.set(code.toUpperCase());
      this.saveCartToStorage();
      return true;
    }
    return false;
  }

  removePromoCode(): void {
    this._promoCode.set('');
    this.saveCartToStorage();
  }

  clearCart(): void {
    this._items.set([]);
    this._deliveryAddress.set('');
    this._specialInstructions.set('');
    this._promoCode.set('');
    this.saveCartToStorage();
  }

  getItemQuantity(itemId: string): number {
    const item = this._items().find(item => item.id === itemId);
    return item ? item.quantity : 0;
  }

  hasItems(): boolean {
    return this._items().length > 0;
  }

  canCheckout(): boolean {
    return this.hasItems() && this._deliveryAddress().trim().length > 0;
  }

  // Get restaurants in cart (for multi-restaurant orders)
  getRestaurants(): string[] {
    const restaurants = new Set(this._items().map(item => item.restaurant));
    return Array.from(restaurants);
  }

  // Check if cart has items from multiple restaurants
  hasMultipleRestaurants(): boolean {
    return this.getRestaurants().length > 1;
  }

  private saveCartToStorage(): void {
    const cartData = {
      items: this._items(),
      deliveryAddress: this._deliveryAddress(),
      specialInstructions: this._specialInstructions(),
      promoCode: this._promoCode()
    };
    localStorage.setItem('nova-cart', JSON.stringify(cartData));
  }

  private loadCartFromStorage(): void {
    try {
      const cartData = localStorage.getItem('nova-cart');
      if (cartData) {
        const parsed = JSON.parse(cartData);
        this._items.set(parsed.items || []);
        this._deliveryAddress.set(parsed.deliveryAddress || '');
        this._specialInstructions.set(parsed.specialInstructions || '');
        this._promoCode.set(parsed.promoCode || '');
      }
    } catch (error) {
      console.error('Error loading cart from storage:', error);
      this.clearCart();
    }
  }

  // Format currency values
  formatCurrency(amount: number): string {
    return this.currencyService.formatCurrency(amount);
  }

  // Validate promo code
  validatePromoCode(code: string): { valid: boolean; message: string; discount?: number } {
    const upperCode = code.toUpperCase();
    
    switch (upperCode) {
      case 'WELCOME10':
        return {
          valid: true,
          message: '10% discount applied!',
          discount: 0.1
        };
      case 'FREETOWN20':
        return {
          valid: true,
          message: '20% discount for Freetown residents!',
          discount: 0.2
        };
      case 'STUDENT15':
        return {
          valid: true,
          message: '15% student discount applied!',
          discount: 0.15
        };
      default:
        return {
          valid: false,
          message: 'Invalid promo code'
        };
    }
  }
}