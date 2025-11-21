import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <i [class]="iconClass" [style.font-size.px]="size"></i>
  `,
  styles: [`
    i {
      display: inline-block;
      line-height: 1;
    }
  `]
})
export class IconComponent {
  @Input() name = '';
  @Input() size = 16;

  get iconClass(): string {
    // Using Bootstrap Icons as fallback
    const iconMap: { [key: string]: string } = {
      'home': 'bi bi-house',
      'utensils': 'bi bi-cup-straw',
      'package': 'bi bi-box',
      'user': 'bi bi-person',
      'cart': 'bi bi-cart',
      'bell': 'bi bi-bell',
      'menu': 'bi bi-list',
      'close': 'bi bi-x',
      'eye': 'bi bi-eye',
      'eye-off': 'bi bi-eye-slash',
      'mail': 'bi bi-envelope',
      'lock': 'bi bi-lock',
      'phone': 'bi bi-telephone',
      'search': 'bi bi-search',
      'star': 'bi bi-star',
      'heart': 'bi bi-heart',
      'plus': 'bi bi-plus',
      'minus': 'bi bi-dash',
      'check': 'bi bi-check',
      'arrow-right': 'bi bi-arrow-right',
      'arrow-left': 'bi bi-arrow-left'
    };

    return iconMap[this.name] || `bi bi-${this.name}`;
  }
}