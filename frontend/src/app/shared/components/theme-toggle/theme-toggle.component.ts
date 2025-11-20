import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService, Theme } from '../../../core/services/theme.service';
import { LucideAngularModule, Sun, Moon, Monitor, ChevronDown, Check } from 'lucide-angular';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="theme-toggle" [class.compact]="compact">
      <button
        *ngIf="!showDropdown"
        type="button"
        class="theme-toggle-button"
        (click)="toggleTheme()"
        [attr.aria-label]="'Switch to ' + getNextThemeLabel()"
        [title]="'Current theme: ' + themeService.getThemeDisplayName(themeService.currentTheme())"
      >
        <lucide-icon 
          [img]="getCurrentIcon()" 
          class="theme-icon"
          [size]="iconSize"
        ></lucide-icon>
        <span *ngIf="showLabel" class="theme-label">
          {{ themeService.getThemeDisplayName(themeService.currentTheme()) }}
        </span>
      </button>

      <div *ngIf="showDropdown" class="theme-dropdown" [class.open]="isDropdownOpen">
        <button
          type="button"
          class="theme-dropdown-trigger"
          (click)="toggleDropdown()"
          [attr.aria-expanded]="isDropdownOpen"
          aria-haspopup="true"
        >
          <lucide-icon 
            [img]="getCurrentIcon()" 
            class="theme-icon"
            [size]="iconSize"
          ></lucide-icon>
          <span *ngIf="showLabel" class="theme-label">
            {{ themeService.getThemeDisplayName(themeService.currentTheme()) }}
          </span>
          <lucide-icon 
            [img]="chevronDownIcon" 
            class="dropdown-arrow"
            [class.rotated]="isDropdownOpen"
            size="16"
          ></lucide-icon>
        </button>

        <div class="theme-dropdown-menu" [class.show]="isDropdownOpen">
          <button
            *ngFor="let theme of availableThemes"
            type="button"
            class="theme-option"
            [class.active]="themeService.currentTheme() === theme.value"
            (click)="selectTheme(theme.value)"
          >
            <lucide-icon 
              [img]="getThemeIcon(theme.value)" 
              class="theme-option-icon"
              size="16"
            ></lucide-icon>
            <span class="theme-option-label">{{ theme.label }}</span>
            <div 
              *ngIf="themeService.currentTheme() === theme.value" 
              class="theme-option-check"
            >
              <lucide-icon [img]="checkIcon" size="14"></lucide-icon>
            </div>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .theme-toggle {
      position: relative;
      display: inline-block;
    }

    .theme-toggle-button,
    .theme-dropdown-trigger {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      background-color: var(--nova-bg-secondary);
      border: 1px solid var(--nova-border);
      border-radius: var(--nova-radius-md);
      color: var(--nova-text-primary);
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: var(--nova-transition);
      outline: none;
    }

    .theme-toggle-button:hover,
    .theme-dropdown-trigger:hover {
      background-color: var(--nova-bg-tertiary);
      border-color: var(--nova-primary);
    }

    .theme-toggle-button:focus-visible,
    .theme-dropdown-trigger:focus-visible {
      box-shadow: 0 0 0 2px var(--nova-primary);
    }

    .theme-icon {
      color: var(--nova-primary);
      transition: var(--nova-transition);
    }

    .theme-label {
      color: var(--nova-text-secondary);
      font-size: 0.875rem;
    }

    .dropdown-arrow {
      color: var(--nova-text-muted);
      transition: transform 0.2s ease;
    }

    .dropdown-arrow.rotated {
      transform: rotate(180deg);
    }

    .theme-dropdown-menu {
      position: absolute;
      top: 100%;
      right: 0;
      z-index: 50;
      min-width: 160px;
      margin-top: 0.25rem;
      background-color: var(--nova-bg-primary);
      border: 1px solid var(--nova-border);
      border-radius: var(--nova-radius-md);
      box-shadow: 0 4px 12px var(--nova-shadow);
      opacity: 0;
      visibility: hidden;
      transform: translateY(-8px);
      transition: all 0.2s ease;
    }

    .theme-dropdown-menu.show {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }

    .theme-option {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      width: 100%;
      padding: 0.75rem 1rem;
      background: none;
      border: none;
      color: var(--nova-text-primary);
      font-size: 0.875rem;
      cursor: pointer;
      transition: var(--nova-transition);
      outline: none;
    }

    .theme-option:hover {
      background-color: var(--nova-bg-secondary);
    }

    .theme-option:focus-visible {
      background-color: var(--nova-bg-secondary);
      box-shadow: inset 0 0 0 2px var(--nova-primary);
    }

    .theme-option.active {
      background-color: var(--nova-primary);
      color: white;
    }

    .theme-option.active .theme-option-icon {
      color: white;
    }

    .theme-option-icon {
      color: var(--nova-text-muted);
      flex-shrink: 0;
    }

    .theme-option.active .theme-option-icon {
      color: white;
    }

    .theme-option-label {
      flex: 1;
      text-align: left;
    }

    .theme-option-check {
      color: white;
      flex-shrink: 0;
    }

    /* Compact variant */
    .theme-toggle.compact .theme-toggle-button,
    .theme-toggle.compact .theme-dropdown-trigger {
      padding: 0.375rem;
      min-width: 2.25rem;
      justify-content: center;
    }

    .theme-toggle.compact .theme-label {
      display: none;
    }

    /* Animation for theme transitions */
    .theme-toggle-button .theme-icon,
    .theme-dropdown-trigger .theme-icon {
      animation: theme-icon-spin 0.3s ease-in-out;
    }

    @keyframes theme-icon-spin {
      0% { transform: rotate(0deg) scale(1); }
      50% { transform: rotate(180deg) scale(0.8); }
      100% { transform: rotate(360deg) scale(1); }
    }

    /* Dark mode adjustments */
    .dark .theme-dropdown-menu {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }
  `]
})
export class ThemeToggleComponent {
  @Input() compact = false;
  @Input() showLabel = true;
  @Input() showDropdown = false;
  @Input() iconSize = 18;

  isDropdownOpen = false;
  availableThemes: { value: Theme; label: string; icon: string }[] = [];

  // Lucide icons
  readonly sunIcon = Sun;
  readonly moonIcon = Moon;
  readonly monitorIcon = Monitor;
  readonly chevronDownIcon = ChevronDown;
  readonly checkIcon = Check;

  constructor(public themeService: ThemeService) {
    this.availableThemes = this.themeService.getAvailableThemes();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  selectTheme(theme: Theme): void {
    this.themeService.setTheme(theme);
    this.isDropdownOpen = false;
  }

  getCurrentIcon() {
    return this.getThemeIcon(this.themeService.currentTheme());
  }

  getThemeIcon(theme: Theme) {
    switch (theme) {
      case 'light':
        return this.sunIcon;
      case 'dark':
        return this.moonIcon;
      case 'system':
        return this.monitorIcon;
      default:
        return this.monitorIcon;
    }
  }

  getNextThemeLabel(): string {
    const current = this.themeService.currentTheme();
    switch (current) {
      case 'light':
        return 'dark mode';
      case 'dark':
        return 'light mode';
      case 'system':
        return 'light mode';
      default:
        return 'dark mode';
    }
  }
}