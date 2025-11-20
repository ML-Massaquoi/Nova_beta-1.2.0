import { Injectable, signal, effect, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'light' | 'dark' | 'system';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'nova-theme';
  
  // Reactive signals for theme state
  public readonly currentTheme = signal<Theme>('system');
  public readonly isDarkMode = signal<boolean>(false);
  public readonly isSystemDark = signal<boolean>(false);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.initializeTheme();
      this.setupSystemThemeListener();
      
      // Effect to apply theme changes
      effect(() => {
        this.applyTheme();
      });
    }
  }

  /**
   * Initialize theme from localStorage or system preference
   */
  private initializeTheme(): void {
    const savedTheme = localStorage.getItem(this.storageKey) as Theme;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    this.isSystemDark.set(systemDark);
    
    if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
      this.currentTheme.set(savedTheme);
    } else {
      this.currentTheme.set('system');
    }
    
    this.updateDarkModeState();
  }

  /**
   * Setup listener for system theme changes
   */
  private setupSystemThemeListener(): void {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    mediaQuery.addEventListener('change', (e) => {
      this.isSystemDark.set(e.matches);
      if (this.currentTheme() === 'system') {
        this.updateDarkModeState();
      }
    });
  }

  /**
   * Update dark mode state based on current theme
   */
  private updateDarkModeState(): void {
    const theme = this.currentTheme();
    let isDark = false;
    
    switch (theme) {
      case 'dark':
        isDark = true;
        break;
      case 'light':
        isDark = false;
        break;
      case 'system':
        isDark = this.isSystemDark();
        break;
    }
    
    this.isDarkMode.set(isDark);
  }

  /**
   * Apply theme to document
   */
  private applyTheme(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
    const isDark = this.isDarkMode();
    const htmlElement = document.documentElement;
    
    if (isDark) {
      htmlElement.classList.add('dark');
      htmlElement.setAttribute('data-theme', 'dark');
    } else {
      htmlElement.classList.remove('dark');
      htmlElement.setAttribute('data-theme', 'light');
    }
    
    // Update meta theme-color for mobile browsers
    this.updateMetaThemeColor(isDark);
  }

  /**
   * Update meta theme-color for mobile browsers
   */
  private updateMetaThemeColor(isDark: boolean): void {
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    const color = isDark ? '#0f172a' : '#ffffff';
    
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', color);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.content = color;
      document.head.appendChild(meta);
    }
  }

  /**
   * Set theme and save to localStorage
   */
  setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
    this.updateDarkModeState();
    
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.storageKey, theme);
    }
  }

  /**
   * Toggle between light and dark themes
   */
  toggleTheme(): void {
    const current = this.currentTheme();
    const newTheme: Theme = current === 'dark' ? 'light' : 'dark';
    this.setTheme(newTheme);
  }

  /**
   * Get theme display name
   */
  getThemeDisplayName(theme: Theme): string {
    switch (theme) {
      case 'light':
        return 'Light';
      case 'dark':
        return 'Dark';
      case 'system':
        return 'System';
      default:
        return 'Unknown';
    }
  }

  /**
   * Get available themes
   */
  getAvailableThemes(): { value: Theme; label: string; icon: string }[] {
    return [
      { value: 'light', label: 'Light', icon: 'sun' },
      { value: 'dark', label: 'Dark', icon: 'moon' },
      { value: 'system', label: 'System', icon: 'monitor' }
    ];
  }

  /**
   * Get current theme icon
   */
  getCurrentThemeIcon(): string {
    const theme = this.currentTheme();
    switch (theme) {
      case 'light':
        return 'sun';
      case 'dark':
        return 'moon';
      case 'system':
        return 'monitor';
      default:
        return 'monitor';
    }
  }

  /**
   * Check if system supports dark mode
   */
  systemSupportsDarkMode(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  /**
   * Get CSS custom property value
   */
  getCSSCustomProperty(property: string): string {
    if (!isPlatformBrowser(this.platformId)) return '';
    return getComputedStyle(document.documentElement).getPropertyValue(property).trim();
  }

  /**
   * Set CSS custom property
   */
  setCSSCustomProperty(property: string, value: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    document.documentElement.style.setProperty(property, value);
  }
}