import { Component, Input, Output, EventEmitter, signal, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { AuthModalComponent } from '../auth/auth-modal.component';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { IconComponent } from '../icon/icon.component';

export interface NavItem {
  label: string;
  route?: string;
  icon?: string;
  badge?: number;
  children?: NavItem[];
  action?: () => void;
}

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule, ThemeToggleComponent, AuthModalComponent, IconComponent],
  templateUrl: './navigation.component.html',
  styles: [`
    .nova-nav {
      background-color: var(--nova-bg-primary);
      border-bottom: 1px solid var(--nova-border);
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(8px);
    }

    .nav-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 var(--nova-space-sm);
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 4rem;
    }

    /* Brand */
    .nav-brand {
      flex-shrink: 0;
    }

    .brand-link {
      display: flex;
      align-items: center;
      gap: var(--nova-space-sm);
      text-decoration: none;
      color: var(--nova-text-primary);
      font-weight: 600;
      font-size: 1.25rem;
    }

    .brand-logo {
      height: 2rem;
      width: auto;
    }

    .brand-text {
      background: linear-gradient(135deg, var(--nova-primary), var(--nova-primary-light));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    /* Desktop Navigation */
    .nav-menu {
      flex: 1;
      display: flex;
      justify-content: center;
      margin: 0 var(--nova-space-lg);
    }

    .nav-items {
      display: flex;
      align-items: center;
      gap: var(--nova-space-md);
    }

    .nav-item {
      position: relative;
    }

    .nav-link,
    .nav-button {
      display: flex;
      align-items: center;
      gap: var(--nova-space-xs);
      padding: 0.5rem 0.75rem;
      border-radius: var(--nova-radius-md);
      color: var(--nova-text-secondary);
      text-decoration: none;
      font-weight: 500;
      font-size: 0.875rem;
      transition: var(--nova-transition);
      background: none;
      border: none;
      cursor: pointer;
      outline: none;
    }

    .nav-link:hover,
    .nav-button:hover,
    .nav-link.active {
      color: var(--nova-primary);
      background-color: var(--nova-bg-secondary);
    }

    .nav-link:focus-visible,
    .nav-button:focus-visible {
      box-shadow: 0 0 0 2px var(--nova-primary);
    }

    .nav-icon {
      color: currentColor;
    }

    .nav-badge {
      background-color: var(--nova-primary);
      color: white;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.125rem 0.375rem;
      border-radius: 9999px;
      min-width: 1.25rem;
      text-align: center;
    }

    /* Dropdown */
    .nav-dropdown {
      position: absolute;
      top: 100%;
      left: 0;
      min-width: 200px;
      background-color: var(--nova-bg-primary);
      border: 1px solid var(--nova-border);
      border-radius: var(--nova-radius-md);
      box-shadow: 0 4px 12px var(--nova-shadow);
      opacity: 0;
      visibility: hidden;
      transform: translateY(-8px);
      transition: all 0.2s ease;
      z-index: 50;
    }

    .nav-item:hover .nav-dropdown {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }

    .dropdown-link {
      display: flex;
      align-items: center;
      gap: var(--nova-space-sm);
      padding: 0.75rem 1rem;
      color: var(--nova-text-primary);
      text-decoration: none;
      font-size: 0.875rem;
      transition: var(--nova-transition);
    }

    .dropdown-link:hover,
    .dropdown-link.active {
      background-color: var(--nova-bg-secondary);
      color: var(--nova-primary);
    }

    .dropdown-icon {
      color: var(--nova-text-muted);
    }

    /* Actions */
    .nav-actions {
      display: flex;
      align-items: center;
      gap: var(--nova-space-sm);
      flex-shrink: 0;
    }

    .action-button {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 2.5rem;
      height: 2.5rem;
      background: none;
      border: none;
      border-radius: var(--nova-radius-md);
      color: var(--nova-text-secondary);
      cursor: pointer;
      transition: var(--nova-transition);
      outline: none;
    }

    .action-button:hover {
      background-color: var(--nova-bg-secondary);
      color: var(--nova-primary);
    }

    .action-button:focus-visible {
      box-shadow: 0 0 0 2px var(--nova-primary);
    }

    .cart-badge,
    .notification-badge {
      position: absolute;
      top: -0.25rem;
      right: -0.25rem;
      background-color: var(--nova-error);
      color: white;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.125rem 0.25rem;
      border-radius: 9999px;
      min-width: 1rem;
      height: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* User Menu */
    .user-menu {
      position: relative;
    }

    .user-button {
      display: flex;
      align-items: center;
      gap: var(--nova-space-xs);
      padding: 0.25rem;
      background: none;
      border: none;
      border-radius: var(--nova-radius-md);
      cursor: pointer;
      transition: var(--nova-transition);
      outline: none;
    }

    .user-button:hover {
      background-color: var(--nova-bg-secondary);
    }

    .user-button:focus-visible {
      box-shadow: 0 0 0 2px var(--nova-primary);
    }

    .user-avatar {
      width: 2rem;
      height: 2rem;
      border-radius: 50%;
      object-fit: cover;
    }

    .user-avatar-placeholder {
      width: 2rem;
      height: 2rem;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--nova-primary), var(--nova-primary-light));
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 0.75rem;
    }

    .user-icon {
      color: var(--nova-text-secondary);
    }

    /* Auth Buttons */
    .auth-buttons {
      display: flex;
      align-items: center;
      gap: var(--nova-space-sm);
    }

    .btn {
      padding: 0.5rem 1rem;
      border-radius: var(--nova-radius-md);
      font-weight: 500;
      font-size: 0.875rem;
      transition: var(--nova-transition);
      border: 1px solid;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      outline: none;
    }

    .btn-primary {
      background: linear-gradient(135deg, var(--nova-primary), var(--nova-primary-light));
      border-color: var(--nova-primary);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(var(--nova-primary-rgb), 0.3);
    }

    .btn-outline-primary {
      background: transparent;
      border-color: var(--nova-primary);
      color: var(--nova-primary);
    }

    .btn-outline-primary:hover {
      background-color: var(--nova-primary);
      color: white;
    }

    .btn:focus-visible {
      box-shadow: 0 0 0 2px var(--nova-primary);
    }

    .user-name {
      color: var(--nova-text-primary);
      font-weight: 500;
      font-size: 0.875rem;
    }

    .user-dropdown {
      position: absolute;
      top: 100%;
      right: 0;
      min-width: 200px;
      background-color: var(--nova-bg-primary);
      border: 1px solid var(--nova-border);
      border-radius: var(--nova-radius-md);
      box-shadow: 0 4px 12px var(--nova-shadow);
      opacity: 0;
      visibility: hidden;
      transform: translateY(-8px);
      transition: all 0.2s ease;
      z-index: 50;
    }

    .user-dropdown.show {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }

    .user-dropdown-header {
      padding: 1rem;
      background-color: var(--nova-bg-secondary);
      border-radius: var(--nova-radius-md) var(--nova-radius-md) 0 0;
    }

    .user-info {
      text-align: center;
    }

    .user-display-name {
      font-weight: 600;
      color: var(--nova-text-primary);
      font-size: 0.875rem;
    }

    .user-email {
      font-size: 0.75rem;
      color: var(--nova-text-muted);
      margin-top: 0.25rem;
    }

    .dropdown-divider {
      height: 1px;
      background-color: var(--nova-border);
      margin: 0;
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      padding: 0.75rem 1rem;
      color: var(--nova-text-primary);
      text-decoration: none;
      font-size: 0.875rem;
      transition: var(--nova-transition);
      background: none;
      border: none;
      width: 100%;
      text-align: left;
      cursor: pointer;
    }

    .dropdown-item:hover {
      background-color: var(--nova-bg-secondary);
      color: var(--nova-primary);
    }

    .dropdown-item.text-danger {
      color: var(--nova-error);
    }

    .dropdown-item.text-danger:hover {
      background-color: rgba(var(--nova-error-rgb), 0.1);
      color: var(--nova-error);
    }

    /* Mobile Menu */
    .mobile-menu-toggle {
      display: none;
      align-items: center;
      justify-content: center;
      width: 2.5rem;
      height: 2.5rem;
      background: none;
      border: none;
      border-radius: var(--nova-radius-md);
      color: var(--nova-text-secondary);
      cursor: pointer;
      transition: var(--nova-transition);
      outline: none;
    }

    .mobile-menu-toggle:hover {
      background-color: var(--nova-bg-secondary);
      color: var(--nova-primary);
    }

    .mobile-nav {
      position: fixed;
      top: 4rem;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: var(--nova-bg-primary);
      transform: translateX(-100%);
      transition: transform 0.3s ease;
      z-index: 99;
      overflow-y: auto;
    }

    .mobile-nav.open {
      transform: translateX(0);
    }

    .mobile-nav-content {
      padding: var(--nova-space-lg);
    }

    .mobile-nav-items {
      display: flex;
      flex-direction: column;
      gap: var(--nova-space-xs);
    }

    .mobile-nav-link,
    .mobile-nav-button {
      display: flex;
      align-items: center;
      gap: var(--nova-space-sm);
      padding: 0.75rem 1rem;
      border-radius: var(--nova-radius-md);
      color: var(--nova-text-primary);
      text-decoration: none;
      font-weight: 500;
      transition: var(--nova-transition);
      background: none;
      border: none;
      cursor: pointer;
      outline: none;
      width: 100%;
      text-align: left;
    }

    .mobile-nav-link:hover,
    .mobile-nav-button:hover,
    .mobile-nav-link.active {
      background-color: var(--nova-bg-secondary);
      color: var(--nova-primary);
    }

    .mobile-nav-icon {
      color: currentColor;
    }

    .mobile-submenu {
      margin-left: var(--nova-space-lg);
      padding-left: var(--nova-space-sm);
      border-left: 2px solid var(--nova-border);
    }

    .mobile-submenu-link {
      display: flex;
      align-items: center;
      gap: var(--nova-space-sm);
      padding: 0.5rem 0.75rem;
      border-radius: var(--nova-radius-sm);
      color: var(--nova-text-secondary);
      text-decoration: none;
      font-size: 0.875rem;
      transition: var(--nova-transition);
    }

    .mobile-submenu-link:hover,
    .mobile-submenu-link.active {
      background-color: var(--nova-bg-secondary);
      color: var(--nova-primary);
    }

    .mobile-overlay {
      position: fixed;
      top: 4rem;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 98;
    }

    /* Responsive */
    .desktop-only {
      display: block;
    }

    .mobile-only {
      display: none;
    }

    @media (max-width: 768px) {
      .desktop-only {
        display: none;
      }

      .mobile-only {
        display: flex;
      }

      .nav-menu {
        display: none;
      }

      .nav-actions {
        gap: var(--nova-space-xs);
      }

      .user-name {
        display: none;
      }
    }

    /* Accessibility */
    @media (prefers-reduced-motion: reduce) {
      .nav-dropdown,
      .user-dropdown,
      .mobile-nav {
        transition: none;
      }
    }
  `]
})
export class NavigationComponent {
  @Input() brandName = 'Nova';
  @Input() brandRoute = '/';
  @Input() logoUrl?: string;
  @Input() navItems: NavItem[] = [];
  @Input() showCart = true;
  @Input() showNotifications = true;
  @Input() cartCount = 0;
  @Input() notificationCount = 0;

  @Output() cartClick = new EventEmitter<void>();
  @Output() notificationClick = new EventEmitter<void>();
  @Output() navItemClick = new EventEmitter<NavItem>();

  @ViewChild('authModal') authModal!: AuthModalComponent;

  // Signals for reactive state
  private readonly _isMobileMenuOpen = signal(false);
  private readonly _isUserMenuOpen = signal(false);



  // Getters for signals
  isMobileMenuOpen = this._isMobileMenuOpen.asReadonly();
  isUserMenuOpen = this._isUserMenuOpen.asReadonly();

  public readonly cartService = inject(CartService);

  constructor(public authService: AuthService) {}

  toggleMobileMenu(): void {
    this._isMobileMenuOpen.update(open => !open);
  }

  closeMobileMenu(): void {
    this._isMobileMenuOpen.set(false);
  }

  toggleUserMenu(): void {
    this._isUserMenuOpen.update(open => !open);
  }

  onCartClick(): void {
    this.cartClick.emit();
  }

  onNotificationClick(): void {
    this.notificationClick.emit();
  }

  onNavItemClick(item: NavItem): void {
    if (item.action) {
      item.action();
    }
    this.navItemClick.emit(item);
  }

  onMobileNavClick(item: NavItem): void {
    this.onNavItemClick(item);
    this.closeMobileMenu();
  }

  // Auth methods
  showLogin(): void {
    this.authModal.showLogin();
  }

  showRegister(): void {
    this.authModal.showRegister();
  }

  onAuthSuccess(): void {
    // Close user menu if open
    this._isUserMenuOpen.set(false);
    // You can add additional success handling here
  }

  logout(): void {
    this.authService.logout();
    this._isUserMenuOpen.set(false);
  }
}