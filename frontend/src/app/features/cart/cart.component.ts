import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  template: `
    <div class="cart-container">
      <div class="container">
        <header class="cart-header">
          <h1>Shopping Cart</h1>
          <p *ngIf="!cartService.isEmpty()">{{ cartService.itemCount() }} item(s) in your cart</p>
        </header>

        <!-- Empty Cart State -->
        <div *ngIf="cartService.isEmpty()" class="empty-cart">
          <div class="empty-cart-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Add some delicious items from our menu!</p>
          <a routerLink="/menu" class="btn btn-primary">Browse Menu</a>
        </div>

        <!-- Cart Items -->
        <div *ngIf="!cartService.isEmpty()" class="cart-content">
          <div class="cart-items">
            <div *ngFor="let item of cartService.items()" class="cart-item">
              <div class="item-image">
                <img [src]="item.image || '/assets/images/placeholder-food.jpg'" [alt]="item.name" />
              </div>
              
              <div class="item-details">
                <h3 class="item-name">{{ item.name }}</h3>
                <p class="item-category">{{ getCategoryName(item.category) }}</p>
                <p *ngIf="item.notes" class="item-notes">{{ item.notes }}</p>
              </div>
              
              <div class="item-quantity">
                <button class="quantity-btn" (click)="decreaseQuantity(item.id)">
                  <app-icon name="minus" [size]="16"></app-icon>
                </button>
                <span class="quantity">{{ item.quantity }}</span>
                <button class="quantity-btn" (click)="increaseQuantity(item.id)">
                  <app-icon name="plus" [size]="16"></app-icon>
                </button>
              </div>
              
              <div class="item-price">
                <div class="unit-price">NLE {{ formatPrice(item.price) }}</div>
                <div class="total-price">NLE {{ formatPrice(item.price * item.quantity) }}</div>
              </div>
              
              <button class="remove-btn" (click)="removeItem(item.id)">
                <app-icon name="x" [size]="20"></app-icon>
              </button>
            </div>
          </div>

          <!-- Cart Summary -->
          <div class="cart-summary">
            <div class="summary-row">
              <span>Subtotal ({{ cartService.itemCount() }} items)</span>
              <span class="amount">NLE {{ formatPrice(cartService.totalAmount()) }}</span>
            </div>
            <div class="summary-row">
              <span>Delivery Fee</span>
              <span class="amount">NLE {{ formatPrice(deliveryFee) }}</span>
            </div>
            <div class="summary-row total">
              <span>Total</span>
              <span class="amount">NLE {{ formatPrice(cartService.totalAmount() + deliveryFee) }}</span>
            </div>
            
            <div class="cart-actions">
              <button class="btn btn-outline-primary" (click)="clearCart()">Clear Cart</button>
              <button class="btn btn-primary" (click)="proceedToCheckout()">
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-container {
      min-height: 100vh;
      padding: 2rem 0;
      background-color: var(--nova-bg-secondary);
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
    }

    .cart-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .cart-header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--nova-text-primary);
      margin-bottom: 0.5rem;
    }

    .empty-cart {
      text-align: center;
      padding: 4rem 2rem;
      background: white;
      border-radius: 1rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .empty-cart-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .empty-cart h2 {
      font-size: 1.5rem;
      color: var(--nova-text-primary);
      margin-bottom: 0.5rem;
    }

    .empty-cart p {
      color: var(--nova-text-secondary);
      margin-bottom: 2rem;
    }

    .cart-content {
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: 2rem;
    }

    .cart-items {
      background: white;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .cart-item {
      display: grid;
      grid-template-columns: 80px 1fr auto auto auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem 0;
      border-bottom: 1px solid var(--nova-border);
    }

    .cart-item:last-child {
      border-bottom: none;
    }

    .item-image img {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 0.5rem;
    }

    .item-details {
      flex: 1;
    }

    .item-name {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--nova-text-primary);
      margin-bottom: 0.25rem;
    }

    .item-category {
      font-size: 0.875rem;
      color: var(--nova-text-secondary);
      margin-bottom: 0.25rem;
    }

    .item-notes {
      font-size: 0.875rem;
      color: var(--nova-text-muted);
      font-style: italic;
    }

    .item-quantity {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .quantity-btn {
      width: 32px;
      height: 32px;
      border: 1px solid var(--nova-border);
      background: white;
      border-radius: 0.25rem;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .quantity-btn:hover {
      background-color: var(--nova-bg-secondary);
      border-color: var(--nova-primary);
    }

    .quantity {
      font-weight: 600;
      min-width: 2rem;
      text-align: center;
    }

    .item-price {
      text-align: right;
    }

    .unit-price {
      font-size: 0.875rem;
      color: var(--nova-text-secondary);
    }

    .total-price {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--nova-text-primary);
    }

    .remove-btn {
      width: 36px;
      height: 36px;
      border: none;
      background: var(--nova-error);
      color: white;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .remove-btn:hover {
      background-color: var(--nova-error-dark);
    }

    .cart-summary {
      background: white;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      height: fit-content;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 0;
      border-bottom: 1px solid var(--nova-border);
    }

    .summary-row:last-of-type {
      border-bottom: none;
    }

    .summary-row.total {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--nova-text-primary);
      border-top: 2px solid var(--nova-border);
      margin-top: 0.5rem;
      padding-top: 1rem;
    }

    .amount {
      font-weight: 600;
      color: var(--nova-text-primary);
    }

    .cart-actions {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-top: 1.5rem;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border-radius: 0.5rem;
      font-weight: 500;
      text-decoration: none;
      border: none;
      cursor: pointer;
      transition: all 0.2s ease;
      text-align: center;
    }

    .btn-primary {
      background-color: var(--nova-primary);
      color: white;
    }

    .btn-primary:hover {
      background-color: var(--nova-primary-dark);
    }

    .btn-outline-primary {
      background-color: transparent;
      color: var(--nova-primary);
      border: 1px solid var(--nova-primary);
    }

    .btn-outline-primary:hover {
      background-color: var(--nova-primary);
      color: white;
    }

    @media (max-width: 768px) {
      .cart-content {
        grid-template-columns: 1fr;
      }

      .cart-item {
        grid-template-columns: 60px 1fr auto;
        gap: 0.75rem;
      }

      .item-quantity {
        grid-column: 1 / -1;
        justify-content: center;
        margin-top: 0.5rem;
      }

      .item-price {
        grid-column: 1 / -1;
        text-align: center;
        margin-top: 0.5rem;
      }

      .remove-btn {
        grid-row: 1;
        grid-column: 3;
      }
    }
  `]
})
export class CartComponent {
  readonly cartService = inject(CartService);
  readonly deliveryFee = 5000; // NLE 5,000 delivery fee

  increaseQuantity(itemId: string): void {
    const currentQuantity = this.cartService.getItemQuantity(itemId);
    this.cartService.updateQuantity(itemId, currentQuantity + 1);
  }

  decreaseQuantity(itemId: string): void {
    const currentQuantity = this.cartService.getItemQuantity(itemId);
    if (currentQuantity > 1) {
      this.cartService.updateQuantity(itemId, currentQuantity - 1);
    }
  }

  removeItem(itemId: string): void {
    Swal.fire({
      title: 'Remove Item?',
      text: 'Are you sure you want to remove this item from your cart?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'var(--nova-error)',
      cancelButtonColor: 'var(--nova-text-secondary)',
      confirmButtonText: 'Yes, remove it',
      cancelButtonText: 'Cancel',
      background: 'var(--nova-bg-primary)',
      color: 'var(--nova-text-primary)',
      customClass: {
        popup: 'nova-alert'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.cartService.removeItem(itemId);
        Swal.fire({
          icon: 'success',
          title: 'Removed!',
          text: 'Item has been removed from your cart.',
          timer: 1500,
          showConfirmButton: false,
          background: 'var(--nova-bg-primary)',
          color: 'var(--nova-text-primary)',
          iconColor: 'var(--nova-success)',
          customClass: {
            popup: 'nova-alert'
          }
        });
      }
    });
  }

  clearCart(): void {
    Swal.fire({
      title: 'Clear Cart?',
      text: 'Are you sure you want to remove all items from your cart?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'var(--nova-error)',
      cancelButtonColor: 'var(--nova-text-secondary)',
      confirmButtonText: 'Yes, clear cart',
      cancelButtonText: 'Cancel',
      background: 'var(--nova-bg-primary)',
      color: 'var(--nova-text-primary)',
      customClass: {
        popup: 'nova-alert'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.cartService.clearCart();
        Swal.fire({
          icon: 'success',
          title: 'Cart Cleared!',
          text: 'All items have been removed from your cart.',
          timer: 1500,
          showConfirmButton: false,
          background: 'var(--nova-bg-primary)',
          color: 'var(--nova-text-primary)',
          iconColor: 'var(--nova-success)',
          customClass: {
            popup: 'nova-alert'
          }
        });
      }
    });
  }

  proceedToCheckout(): void {
    if (this.cartService.isEmpty()) {
      return;
    }

    // Show checkout form
    Swal.fire({
      title: 'Delivery Address',
      html: `
        <div style="text-align: left;">
          <div style="margin-bottom: 1rem;">
            <label style="display: block; margin-bottom: 0.5rem; font-weight: 500;">Street Address</label>
            <input id="street" class="swal2-input" placeholder="Enter your street address" style="margin: 0;">
          </div>
          <div style="margin-bottom: 1rem;">
            <label style="display: block; margin-bottom: 0.5rem; font-weight: 500;">City</label>
            <input id="city" class="swal2-input" placeholder="City" value="Freetown" style="margin: 0;">
          </div>
          <div style="margin-bottom: 1rem;">
            <label style="display: block; margin-bottom: 0.5rem; font-weight: 500;">State</label>
            <input id="state" class="swal2-input" placeholder="State" value="Western Area" style="margin: 0;">
          </div>
          <div style="margin-bottom: 1rem;">
            <label style="display: block; margin-bottom: 0.5rem; font-weight: 500;">Landmark (Optional)</label>
            <input id="landmark" class="swal2-input" placeholder="Nearby landmark" style="margin: 0;">
          </div>
          <div style="margin-bottom: 1rem;">
            <label style="display: block; margin-bottom: 0.5rem; font-weight: 500;">Special Instructions (Optional)</label>
            <textarea id="instructions" class="swal2-textarea" placeholder="Any special delivery instructions..." style="margin: 0;"></textarea>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Place Order',
      cancelButtonText: 'Cancel',
      confirmButtonColor: 'var(--nova-success)',
      cancelButtonColor: 'var(--nova-text-secondary)',
      background: 'var(--nova-bg-primary)',
      color: 'var(--nova-text-primary)',
      customClass: {
        popup: 'nova-alert'
      },
      preConfirm: () => {
        const street = (document.getElementById('street') as HTMLInputElement).value;
        const city = (document.getElementById('city') as HTMLInputElement).value;
        const state = (document.getElementById('state') as HTMLInputElement).value;
        const landmark = (document.getElementById('landmark') as HTMLInputElement).value;
        const instructions = (document.getElementById('instructions') as HTMLTextAreaElement).value;

        if (!street || !city || !state) {
          Swal.showValidationMessage('Please fill in all required fields');
          return false;
        }

        return { street, city, state, landmark, instructions };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.placeOrder(result.value);
      }
    });
  }

  private placeOrder(addressData: any): void {
    // This will be implemented when we connect to the order service
    Swal.fire({
      icon: 'success',
      title: 'Order Placed!',
      text: 'Your order has been placed successfully. You will receive a confirmation shortly.',
      confirmButtonColor: 'var(--nova-success)',
      background: 'var(--nova-bg-primary)',
      color: 'var(--nova-text-primary)',
      iconColor: 'var(--nova-success)',
      customClass: {
        popup: 'nova-alert'
      }
    }).then(() => {
      // Clear cart after successful order
      this.cartService.clearCart();
      // Navigate to orders page
      window.location.href = '/orders';
    });
  }

  getCategoryName(category?: string): string {
    if (!category) return 'Unknown';
    return category.charAt(0).toUpperCase() + category.slice(1);
  }

  formatPrice(price: number): string {
    return price.toLocaleString();
  }
}