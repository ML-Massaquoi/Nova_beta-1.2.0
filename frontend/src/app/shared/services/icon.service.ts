import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class IconService {
  // Simple icon mapping using Unicode symbols and CSS classes
  private icons: Record<string, string> = {
    // Navigation icons
    'home': '🏠',
    'menu': '📋',
    'search': '🔍',
    'user': '👤',
    'shopping-cart': '🛒',
    'heart': '❤️',
    'star': '⭐',
    'settings': '⚙️',
    
    // Action icons
    'plus': '+',
    'minus': '−',
    'edit': '✏️',
    'delete': '🗑️',
    'save': '💾',
    'cancel': '❌',
    'check': '✓',
    'close': '×',
    
    // Status icons
    'clock': '🕐',
    'truck': '🚚',
    'package': '📦',
    'check-circle': '✅',
    'x-circle': '❌',
    'warning': '⚠️',
    'info': 'ℹ️',
    
    // Communication icons
    'phone': '📞',
    'message': '💬',
    'mail': '📧',
    'send': '📤',
    
    // Location icons
    'map-pin': '📍',
    'location': '📍',
    'navigation': '🧭',
    
    // Food & Restaurant icons
    'chef-hat': '👨‍🍳',
    'utensils': '🍽️',
    'coffee': '☕',
    'pizza': '🍕',
    
    // UI icons
    'chevron-down': '▼',
    'chevron-up': '▲',
    'chevron-left': '◀',
    'chevron-right': '▶',
    'arrow-left': '←',
    'arrow-right': '→',
    
    // Theme icons
    'sun': '☀️',
    'moon': '🌙',
    'monitor': '🖥️',
    
    // Other icons
    'eye': '👁️',
    'eye-off': '🙈',
    'lock': '🔒',
    'unlock': '🔓',
    'filter': '🔽',
    'sort': '↕️',
    'refresh': '🔄',
    'download': '⬇️',
    'upload': '⬆️'
  };

  getIcon(name: string): string {
    return this.icons[name] || '•';
  }

  // Get CSS class for icon (for custom icon fonts if needed)
  getIconClass(name: string): string {
    return `icon-${name}`;
  }

  // Check if icon exists
  hasIcon(name: string): boolean {
    return name in this.icons;
  }

  // Get all available icons
  getAllIcons(): Record<string, string> {
    return { ...this.icons };
  }
}