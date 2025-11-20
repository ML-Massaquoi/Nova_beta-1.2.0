import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, MenuItem } from '../../../core/services/admin.service';
import { CurrencyService } from '../../../core/services/currency.service';

@Component({
  selector: 'app-menu-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './menu-management.component.html',
  styleUrl: './menu-management.component.scss'
})
export class MenuManagementComponent {
  showAddForm = signal(false);
  editingItem = signal<MenuItem | null>(null);
  loading = signal(false);
  error = signal('');
  success = signal('');

  newMenuItem = signal<Partial<MenuItem>>({
    name: '',
    description: '',
    price: 0,
    image: '',
    category: '',
    restaurant: '',
    available: true,
    ingredients: [],
    allergens: [],
    preparationTime: 15
  });

  // Filter and search
  searchTerm = signal('');
  selectedCategory = signal('');
  selectedRestaurant = signal('');
  showAvailableOnly = signal(false);

  // Computed filtered items
  filteredMenuItems = computed(() => {
    let items = this.adminService.menuItems();
    
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      items = items.filter(item => 
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)
      );
    }
    
    if (this.selectedCategory()) {
      items = items.filter(item => item.category === this.selectedCategory());
    }
    
    if (this.selectedRestaurant()) {
      items = items.filter(item => item.restaurant === this.selectedRestaurant());
    }
    
    if (this.showAvailableOnly()) {
      items = items.filter(item => item.available);
    }
    
    return items;
  });

  constructor(
    public adminService: AdminService,
    public currencyService: CurrencyService
  ) {}

  showAddMenuItem(): void {
    this.showAddForm.set(true);
    this.editingItem.set(null);
    this.resetForm();
  }

  editMenuItem(item: MenuItem): void {
    this.editingItem.set(item);
    this.showAddForm.set(true);
    this.newMenuItem.set({
      ...item,
      ingredients: [...item.ingredients],
      allergens: [...item.allergens]
    });
  }

  cancelEdit(): void {
    this.showAddForm.set(false);
    this.editingItem.set(null);
    this.resetForm();
  }

  saveMenuItem(): void {
    const item = this.newMenuItem();
    
    if (!item.name || !item.description || !item.price || !item.category || !item.restaurant) {
      this.error.set('Please fill in all required fields');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    const operation = this.editingItem() 
      ? this.adminService.updateMenuItem(this.editingItem()!.id, item)
      : this.adminService.createMenuItem(item as Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>);

    operation.subscribe({
      next: () => {
        this.success.set(this.editingItem() ? 'Menu item updated successfully!' : 'Menu item created successfully!');
        this.adminService.refreshData();
        this.cancelEdit();
        this.loading.set(false);
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to save menu item');
        this.loading.set(false);
      }
    });
  }

  deleteMenuItem(item: MenuItem): void {
    if (!confirm(`Are you sure you want to delete "${item.name}"?`)) {
      return;
    }

    this.loading.set(true);
    this.adminService.deleteMenuItem(item.id).subscribe({
      next: () => {
        this.success.set('Menu item deleted successfully!');
        this.adminService.refreshData();
        this.loading.set(false);
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to delete menu item');
        this.loading.set(false);
      }
    });
  }

  toggleAvailability(item: MenuItem): void {
    this.adminService.updateMenuItem(item.id, { available: !item.available }).subscribe({
      next: () => {
        this.adminService.refreshData();
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to update availability');
      }
    });
  }

  updateMenuItem(field: keyof MenuItem, value: any): void {
    this.newMenuItem.update(item => ({
      ...item,
      [field]: value
    }));
  }

  updateIngredients(value: string): void {
    const ingredients = value.split(',').map(i => i.trim()).filter(i => i);
    this.updateMenuItem('ingredients', ingredients);
  }

  updateAllergens(value: string): void {
    const allergens = value.split(',').map(a => a.trim()).filter(a => a);
    this.updateMenuItem('allergens', allergens);
  }

  private resetForm(): void {
    this.newMenuItem.set({
      name: '',
      description: '',
      price: 0,
      image: '',
      category: '',
      restaurant: '',
      available: true,
      ingredients: [],
      allergens: [],
      preparationTime: 15
    });
    this.error.set('');
  }
}