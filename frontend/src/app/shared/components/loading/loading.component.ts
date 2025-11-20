import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type LoadingType = 'spinner' | 'skeleton' | 'dots' | 'pulse';
export type LoadingSize = 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loading-container" [class]="containerClass">
      <!-- Spinner Loading -->
      <div *ngIf="type === 'spinner'" class="loading-spinner" [class]="spinnerClass">
        <i class="icon-refresh spinner-icon"></i>
        <span *ngIf="message" class="loading-message">{{ message }}</span>
      </div>

      <!-- Skeleton Loading -->
      <div *ngIf="type === 'skeleton'" class="loading-skeleton">
        <div class="skeleton-item skeleton-title" [style.width.%]="60"></div>
        <div class="skeleton-item skeleton-text" [style.width.%]="80"></div>
        <div class="skeleton-item skeleton-text" [style.width.%]="70"></div>
        <div *ngIf="showAvatar" class="skeleton-item skeleton-avatar"></div>
      </div>

      <!-- Dots Loading -->
      <div *ngIf="type === 'dots'" class="loading-dots" [class]="dotsClass">
        <div class="dot" [style.animation-delay]="'0ms'"></div>
        <div class="dot" [style.animation-delay]="'150ms'"></div>
        <div class="dot" [style.animation-delay]="'300ms'"></div>
        <span *ngIf="message" class="loading-message">{{ message }}</span>
      </div>

      <!-- Pulse Loading -->
      <div *ngIf="type === 'pulse'" class="loading-pulse" [class]="pulseClass">
        <div class="pulse-circle"></div>
        <span *ngIf="message" class="loading-message">{{ message }}</span>
      </div>
    </div>
  `,
  styles: [`
    .loading-container {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--nova-space-md);
    }

    .loading-container.fullscreen {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(4px);
      z-index: 9999;
    }

    .dark .loading-container.fullscreen {
      background-color: rgba(15, 23, 42, 0.9);
    }

    .loading-container.inline {
      display: inline-flex;
      padding: var(--nova-space-xs);
    }

    .loading-container.center {
      min-height: 200px;
    }

    /* Spinner Loading */
    .loading-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--nova-space-sm);
    }

    .spinner-icon {
      color: var(--nova-primary);
      animation: spin 1s linear infinite;
    }

    .loading-spinner.sm .spinner-icon { color: var(--nova-text-muted); }
    .loading-spinner.lg .spinner-icon { color: var(--nova-primary); }
    .loading-spinner.xl .spinner-icon { color: var(--nova-primary); }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* Skeleton Loading */
    .loading-skeleton {
      width: 100%;
      max-width: 400px;
    }

    .skeleton-item {
      background: linear-gradient(
        90deg,
        var(--nova-bg-secondary) 25%,
        var(--nova-bg-tertiary) 50%,
        var(--nova-bg-secondary) 75%
      );
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
      border-radius: var(--nova-radius-sm);
      margin-bottom: var(--nova-space-sm);
    }

    .skeleton-title {
      height: 1.5rem;
    }

    .skeleton-text {
      height: 1rem;
    }

    .skeleton-avatar {
      width: 3rem;
      height: 3rem;
      border-radius: 50%;
    }

    @keyframes skeleton-loading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* Dots Loading */
    .loading-dots {
      display: flex;
      align-items: center;
      gap: var(--nova-space-sm);
    }

    .loading-dots .dot {
      width: 8px;
      height: 8px;
      background-color: var(--nova-primary);
      border-radius: 50%;
      animation: dot-bounce 1.4s infinite ease-in-out both;
    }

    .loading-dots.sm .dot {
      width: 6px;
      height: 6px;
    }

    .loading-dots.lg .dot {
      width: 10px;
      height: 10px;
    }

    .loading-dots.xl .dot {
      width: 12px;
      height: 12px;
    }

    @keyframes dot-bounce {
      0%, 80%, 100% {
        transform: scale(0);
        opacity: 0.5;
      }
      40% {
        transform: scale(1);
        opacity: 1;
      }
    }

    /* Pulse Loading */
    .loading-pulse {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--nova-space-sm);
    }

    .pulse-circle {
      width: 40px;
      height: 40px;
      background-color: var(--nova-primary);
      border-radius: 50%;
      animation: pulse-scale 1.5s infinite ease-in-out;
    }

    .loading-pulse.sm .pulse-circle {
      width: 24px;
      height: 24px;
    }

    .loading-pulse.lg .pulse-circle {
      width: 56px;
      height: 56px;
    }

    .loading-pulse.xl .pulse-circle {
      width: 72px;
      height: 72px;
    }

    @keyframes pulse-scale {
      0%, 100% {
        transform: scale(1);
        opacity: 1;
      }
      50% {
        transform: scale(1.2);
        opacity: 0.7;
      }
    }

    /* Loading Message */
    .loading-message {
      color: var(--nova-text-secondary);
      font-size: 0.875rem;
      font-weight: 500;
      text-align: center;
      margin-top: var(--nova-space-xs);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .loading-container.fullscreen {
        padding: var(--nova-space-lg);
      }
      
      .loading-message {
        font-size: 0.8125rem;
      }
    }

    /* Accessibility */
    @media (prefers-reduced-motion: reduce) {
      .spinner-icon,
      .skeleton-item,
      .dot,
      .pulse-circle {
        animation: none;
      }
      
      .skeleton-item {
        background: var(--nova-bg-tertiary);
      }
    }
  `]
})
export class LoadingComponent {
  @Input() type: LoadingType = 'spinner';
  @Input() size: LoadingSize = 'md';
  @Input() message?: string;
  @Input() fullscreen = false;
  @Input() inline = false;
  @Input() center = false;
  @Input() showAvatar = false;



  get containerClass(): string {
    const classes = [];
    
    if (this.fullscreen) classes.push('fullscreen');
    if (this.inline) classes.push('inline');
    if (this.center) classes.push('center');
    
    return classes.join(' ');
  }

  get spinnerClass(): string {
    return this.size;
  }

  get dotsClass(): string {
    return this.size;
  }

  get pulseClass(): string {
    return this.size;
  }

  get iconSize(): number {
    switch (this.size) {
      case 'sm': return 16;
      case 'md': return 24;
      case 'lg': return 32;
      case 'xl': return 40;
      default: return 24;
    }
  }
}