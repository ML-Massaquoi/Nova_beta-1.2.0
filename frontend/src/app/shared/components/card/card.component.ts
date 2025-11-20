import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export type CardVariant = 'default' | 'elevated' | 'outlined' | 'glass' | 'gradient';
export type CardSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {
  @Input() variant: CardVariant = 'default';
  @Input() size: CardSize = 'md';
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() icon?: any;
  @Input() imageUrl?: string;
  @Input() imageAlt?: string;
  @Input() imageBadge?: string;
  @Input() imageLoading: 'lazy' | 'eager' = 'lazy';
  @Input() hoverable = false;
  @Input() clickable = false;
  @Input() loading = false;

  @Output() cardClick = new EventEmitter<void>();

  get hasHeader(): boolean {
    return !!(this.title || this.subtitle || this.icon || this.hasHeaderActions);
  }

  get hasHeaderActions(): boolean {
    // This would be determined by checking if header-actions content is projected
    // For now, we'll assume false, but this could be enhanced with ContentChild
    return false;
  }

  get hasFooter(): boolean {
    // This would be determined by checking if footer content is projected
    // For now, we'll assume false, but this could be enhanced with ContentChild
    return false;
  }

  get cardClasses(): string {
    const classes: string[] = [this.variant];
    
    if (this.hoverable) classes.push('hoverable');
    if (this.clickable) classes.push('clickable');
    
    return classes.join(' ');
  }

  get iconSize(): number {
    switch (this.size) {
      case 'sm': return 16;
      case 'md': return 20;
      case 'lg': return 24;
      default: return 20;
    }
  }

  onCardClick(): void {
    if (this.clickable && !this.loading) {
      this.cardClick.emit();
    }
  }
}