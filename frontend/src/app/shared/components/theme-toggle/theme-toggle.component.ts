import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../../core/services/theme.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="theme-toggle" [class.compact]="compact">
      <button
        type="button"
        class="theme-toggle-button"
        (click)="toggleTheme()"
        [attr.aria-label]="'Switch theme'"
        [title]="'Current theme: ' + getCurrentThemeLabel()"
      >
        <app-icon 
          [name]="getCurrentIcon()" 
          class="theme-icon"
          [size]="iconSize"
        ></app-icon>
        <span *ngIf="showLabel && !compact" class="theme-label">
          {{ getCurrentThemeLabel() }}
        </span>
      </button>
    </div>
  `,
  styles: [`
    .theme-toggle {
      position: relative;
      display: inline-block;
    }

    .theme-toggle-button {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      background-color: var(--bs-secondary-bg, #f8f9fa);
      border: 1px solid var(--bs-border-color, #dee2e6);
      border-radius: 0.375rem;
      color: var(--bs-body-color);
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      outline: none;
    }

    .theme-toggle-button:hover {
      background-color: var(--bs-tertiary-bg, #e9ecef);
      border-color: var(--bs-primary, #0d6efd);
    }

    .theme-toggle-button:focus-visible {
      box-shadow: 0 0 0 2px rgba(13, 110, 253, 0.25);
    }

    .theme-icon {
      color: var(--bs-primary, #0d6efd);
      transition: all 0.2s ease;
    }

    .theme-label {
      color: var(--bs-secondary-color);
      font-size: 0.875rem;
    }

    /* Compact variant */
    .theme-toggle.compact .theme-toggle-button {
      padding: 0.375rem;
      min-width: 2.25rem;
      justify-content: center;
    }

    /* Animation for theme transitions */
    .theme-toggle-button .theme-icon {
      animation: theme-icon-spin 0.3s ease-in-out;
    }

    @keyframes theme-icon-spin {
      0% { transform: rotate(0deg) scale(1); }
      50% { transform: rotate(180deg) scale(0.8); }
      100% { transform: rotate(360deg) scale(1); }
    }
  `]
})
export class ThemeToggleComponent {
  @Input() compact = false;
  @Input() showLabel = true;
  @Input() iconSize = 18;

  constructor(public themeService: ThemeService) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  getCurrentIcon(): string {
    const theme = this.themeService.currentTheme();
    switch (theme) {
      case 'light':
        return 'sun';
      case 'dark':
        return 'moon';
      case 'system':
        return 'monitor';
      default:
        return 'sun';
    }
  }

  getCurrentThemeLabel(): string {
    const theme = this.themeService.currentTheme();
    switch (theme) {
      case 'light':
        return 'Light';
      case 'dark':
        return 'Dark';
      case 'system':
        return 'System';
      default:
        return 'Light';
    }
  }
}