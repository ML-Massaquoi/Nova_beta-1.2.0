import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconService } from '../../../core/services/icon.service';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span [innerHTML]="iconService.getIcon(name)" [class]="'inline-block ' + class"></span>
  `
})
export class IconComponent {
  @Input() name: string = 'user';
  @Input() class: string = 'w-5 h-5';

  constructor(public iconService: IconService) {}
}