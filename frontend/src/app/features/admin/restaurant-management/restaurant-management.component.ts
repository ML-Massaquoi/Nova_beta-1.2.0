import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, Restaurant } from '../../../core/services/admin.service';
import { CurrencyService } from '../../../core/services/currency.service';

@Component({
  selector: 'app-restaurant-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './restaurant-management.component.html',
  styleUrl: './restaurant-management.component.scss'
})
export class RestaurantManagementComponent {
  showAddForm = signal(false);
  editingRestaurant = signal<Restaurant | null>(null);
  loading = signal(false);
  error = signal('');
  success = signal('');

  newRestaurant = signal<Partial<Restaurant>>({
    name: '',
    description: '',
    image: '',
    rating: 4.0,
    deliveryTime: '30-45 min',
    deliveryFee: 5.00,
    minimumOrder: 15.00,
    cuisine: [],
    active: true
  });

  // Filter and search
  searchTerm = signal('');
  showActiveOnly = signal(false);

  // Computed filtered restaurants
  filteredRestaurants = computed(() => {
    let restaurants = this.adminService.restaurants();
    
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      restaurants = restaurants.filter(restaurant => 
        restaurant.name.toLowerCase().includes(term) ||
        restaurant.description.toLowerCase().includes(term) ||
        restaurant.cuisine.some(c => c.toLowerCase().includes(term))
      );
    }
    
    if (this.showActiveOnly()) {
      restaurants = restaurants.filter(restaurant => restaurant.active);
    }
    
    return restaurants;
  });

  constructor(
    public adminService: AdminService,
    public currencyService: CurrencyService
  ) {}

  showAddRestaurant(): void {
    this.showAddForm.set(true);
    this.editingRestaurant.set(null);
    this.resetForm();
  }

  editRestaurant(restaurant: Restaurant): void {
    this.editingRestaurant.set(restaurant);
    this.showAddForm.set(true);
    this.newRestaurant.set({
      ...restaurant,
      cuisine: [...restaurant.cuisine]
    });
  }

  cancelEdit(): void {
    this.showAddForm.set(false);
    this.editingRestaurant.set(null);
    this.resetForm();
  }

  saveRestaurant(): void {
    const restaurant = this.newRestaurant();
    
    if (!restaurant.name || !restaurant.description || !restaurant.deliveryTime) {
      this.error.set('Please fill in all required fields');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    const operation = this.editingRestaurant() 
      ? this.adminService.updateRestaurant(this.editingRestaurant()!.id, restaurant)
      : this.adminService.createRestaurant(restaurant as Omit<Restaurant, 'id' | 'createdAt' | 'updatedAt'>);

    operation.subscribe({
      next: () => {
        this.success.set(this.editingRestaurant() ? 'Restaurant updated successfully!' : 'Restaurant created successfully!');
        this.adminService.refreshData();
        this.cancelEdit();
        this.loading.set(false);
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to save restaurant');
        this.loading.set(false);
      }
    });
  }

  deleteRestaurant(restaurant: Restaurant): void {
    if (!confirm(`Are you sure you want to delete "${restaurant.name}"?`)) {
      return;
    }

    this.loading.set(true);
    this.adminService.deleteRestaurant(restaurant.id).subscribe({
      next: () => {
        this.success.set('Restaurant deleted successfully!');
        this.adminService.refreshData();
        this.loading.set(false);
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to delete restaurant');
        this.loading.set(false);
      }
    });
  }

  toggleActive(restaurant: Restaurant): void {
    this.adminService.updateRestaurant(restaurant.id, { active: !restaurant.active }).subscribe({
      next: () => {
        this.adminService.refreshData();
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to update status');
      }
    });
  }

  updateRestaurant(field: keyof Restaurant, value: any): void {
    this.newRestaurant.update(restaurant => ({
      ...restaurant,
      [field]: value
    }));
  }

  updateCuisine(value: string): void {
    const cuisine = value.split(',').map(c => c.trim()).filter(c => c);
    this.updateRestaurant('cuisine', cuisine);
  }

  private resetForm(): void {
    this.newRestaurant.set({
      name: '',
      description: '',
      image: '',
      rating: 4.0,
      deliveryTime: '30-45 min',
      deliveryFee: 5.00,
      minimumOrder: 15.00,
      cuisine: [],
      active: true
    });
    this.error.set('');
  }
}