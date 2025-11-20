import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService, CartItem } from '../../core/services/cart.service';
import { CurrencyService } from '../../core/services/currency.service';
import { NleCurrencyPipe } from '../../shared/pipes/currency.pipe';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    NleCurrencyPipe
  ],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent implements OnInit {
  // Icon classes for template
  readonly plusIcon = 'plus';
  readonly minusIcon = 'minus';
  readonly trashIcon = 'trash-2';
  readonly mapPinIcon = 'map-pin';
  readonly tagIcon = 'tag';
  readonly shoppingBagIcon = 'shopping-bag';
  readonly arrowLeftIcon = 'arrow-left';

  // Form data
  deliveryAddress = '';
  specialInstructions = '';
  promoCode = '';
  promoCodeMessage = '';
  promoCodeValid = false;

  // UI state
  isCheckingOut = false;
  showPromoInput = false;

  constructor(
    public cartService: CartService,
    private currencyService: CurrencyService
  ) {}

  ngOnInit(): void {
    // Initialize form data from cart service
    this.deliveryAddress = this.cartService.deliveryAddress();
    this.specialInstructions = this.cartService.specialInstructions();
    this.promoCode = this.cartService.promoCode();
  }

  increaseQuantity(item: CartItem): void {
    this.cartService.updateItemQuantity(item.id, item.quantity + 1);
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      this.cartService.updateItemQuantity(item.id, item.quantity - 1);
    } else {
      this.removeItem(item);
    }
  }

  removeItem(item: CartItem): void {
    this.cartService.deleteItem(item.id);
  }

  updateItemInstructions(item: CartItem, instructions: string): void {
    this.cartService.updateItemInstructions(item.id, instructions);
  }

  onDeliveryAddressChange(): void {
    this.cartService.setDeliveryAddress(this.deliveryAddress);
  }

  onSpecialInstructionsChange(): void {
    this.cartService.setSpecialInstructions(this.specialInstructions);
  }

  togglePromoInput(): void {
    this.showPromoInput = !this.showPromoInput;
    if (!this.showPromoInput) {
      this.promoCode = '';
      this.promoCodeMessage = '';
      this.promoCodeValid = false;
    }
  }

  applyPromoCode(): void {
    if (!this.promoCode.trim()) {
      this.promoCodeMessage = 'Please enter a promo code';
      this.promoCodeValid = false;
      return;
    }

    const validation = this.cartService.validatePromoCode(this.promoCode);
    this.promoCodeValid = validation.valid;
    this.promoCodeMessage = validation.message;

    if (validation.valid) {
      this.cartService.applyPromoCode(this.promoCode);
    }
  }

  removePromoCode(): void {
    this.cartService.removePromoCode();
    this.promoCode = '';
    this.promoCodeMessage = '';
    this.promoCodeValid = false;
    this.showPromoInput = false;
  }

  clearCart(): void {
    if (confirm('Are you sure you want to clear your cart?')) {
      this.cartService.clearCart();
      this.deliveryAddress = '';
      this.specialInstructions = '';
      this.promoCode = '';
      this.promoCodeMessage = '';
      this.promoCodeValid = false;
    }
  }

  proceedToCheckout(): void {
    if (!this.cartService.canCheckout()) {
      if (!this.deliveryAddress.trim()) {
        alert('Please enter your delivery address');
        return;
      }
      if (!this.cartService.hasItems()) {
        alert('Your cart is empty');
        return;
      }
    }

    this.isCheckingOut = true;
    
    // Simulate checkout process
    setTimeout(() => {
      // In a real app, this would make an API call to create the order
      console.log('Processing checkout...', {
        items: this.cartService.items(),
        summary: this.cartService.summary(),
        deliveryAddress: this.deliveryAddress,
        specialInstructions: this.specialInstructions,
        promoCode: this.promoCode
      });

      // Simulate successful order creation
      const orderId = 'ORD-' + Date.now();
      alert(`Order ${orderId} placed successfully! You will receive a confirmation shortly.`);
      
      // Clear cart and redirect
      this.cartService.clearCart();
      this.isCheckingOut = false;
      
      // In a real app, navigate to order confirmation page
      // this.router.navigate(['/orders', orderId]);
    }, 2000);
  }

  getItemSubtotal(item: CartItem): number {
    return item.price * item.quantity;
  }

  getDeliveryFeeText(): string {
    const summary = this.cartService.summary();
    if (summary.deliveryFee === 0) {
      return 'Free Delivery';
    }
    return this.currencyService.formatCurrency(summary.deliveryFee);
  }

  getMinimumForFreeDelivery(): number {
    return 50000; // NLE 50,000
  }

  getRemainingForFreeDelivery(): number {
    const summary = this.cartService.summary();
    const minimum = this.getMinimumForFreeDelivery();
    return Math.max(0, minimum - summary.subtotal);
  }

  shouldShowFreeDeliveryProgress(): boolean {
    const summary = this.cartService.summary();
    return summary.subtotal < this.getMinimumForFreeDelivery() && summary.subtotal > 0;
  }

  getFreeDeliveryProgress(): number {
    const summary = this.cartService.summary();
    const minimum = this.getMinimumForFreeDelivery();
    return Math.min(100, (summary.subtotal / minimum) * 100);
  }
}