import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';
import { CurrencyService } from './core/services/currency.service';
import { NavigationComponent, NavItem } from './shared/components/navigation/navigation.component';
import { IconService } from './core/services/icon.service';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, NavigationComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly themeService = inject(ThemeService);
  private readonly currencyService = inject(CurrencyService);
  private readonly iconService = inject(IconService);
  private readonly platformId = inject(PLATFORM_ID);
  
  protected readonly title = signal('Nova - Sierra Leone Food Delivery');

  // Navigation items for Sierra Leone food delivery
  navItems: NavItem[] = [
    {
      label: 'Home',
      route: '/',
      icon: 'home'
    },
    {
      label: 'Menu',
      route: '/menu',
      icon: 'utensils'
    },
    {
      label: 'Orders',
      route: '/orders',
      icon: 'package',
      badge: 0 // Will be updated dynamically
    },
    {
      label: 'Profile',
      route: '/profile',
      icon: 'user'
    }
  ];

  // Mock data for demo - will be replaced with real data
  cartCount = 0;
  notificationCount = 0;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Theme service will auto-initialize
      this.logCurrencyInfo();
    }
  }

  private logCurrencyInfo() {
    // Log Sierra Leone currency info for development
    const currencyInfo = this.currencyService.getCurrencyInfo();
    console.log('Sierra Leone Currency Info:', currencyInfo);
    console.log('Sample formatting NLE 25,000:', this.currencyService.formatCurrency(25000));
    console.log('Sample compact formatting:', this.currencyService.formatCompactCurrency(1250000));
  }

  onCartClick(): void {
    console.log('Cart clicked - opening cart sidebar');
    // TODO: Implement cart sidebar or navigate to cart page
  }

  onNotificationClick(): void {
    console.log('Notifications clicked - opening notifications panel');
    // TODO: Implement notifications panel
  }

  onNavItemClick(item: NavItem): void {
    console.log('Navigation item clicked:', item.label);
    // Handle any special navigation logic here
  }
}
