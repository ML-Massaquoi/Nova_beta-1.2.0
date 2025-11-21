import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MenuService } from '../../core/services/menu.service';
import { CartService } from '../../core/services/cart.service';
import Swal from 'sweetalert2';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  rating: number;
  isVegetarian?: boolean;
  isSpicy?: boolean;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="menu-container">
      <div class="container">
        <header class="menu-header">
          <h1>Our Menu</h1>
          <p>Discover delicious Sierra Leonean cuisine</p>
        </header>

        <div class="menu-filters">
          <div class="search-box">
            <input 
              type="text" 
              class="form-control" 
              placeholder="Search for dishes..."
              [(ngModel)]="searchTerm"
              (input)="filterItems()"
            />
          </div>
          
          <div class="category-filters">
            <button 
              *ngFor="let category of categories" 
              class="btn"
              [class.btn-primary]="selectedCategory() === category.id"
              [class.btn-outline-primary]="selectedCategory() !== category.id"
              (click)="selectCategory(category.id)"
            >
              {{ category.name }}
            </button>
          </div>
        </div>

        <div class="menu-grid">
          <div 
            *ngFor="let item of filteredItems()" 
            class="menu-item-card"
          >
            <div class="item-image">
              <img 
                [src]="item.imageUrl || '/assets/images/placeholder-food.jpg'" 
                [alt]="item.name"
                loading="lazy"
              />
              <div class="item-badges">
                <span *ngIf="item.isVegetarian" class="badge badge-success">Vegetarian</span>
                <span *ngIf="item.isSpicy" class="badge badge-warning">Spicy</span>
              </div>
            </div>
            
            <div class="item-content">
              <h3 class="item-name">{{ item.name }}</h3>
              <p class="item-description">{{ item.description }}</p>
              
              <div class="item-meta">
                <div class="item-rating">
                  <span class="rating-stars">★★★★☆</span>
                  <span class="rating-value">{{ item.rating }}</span>
                </div>
                <div class="item-category">{{ getCategoryName(item.category) }}</div>
              </div>
              
              <div class="item-footer">
                <div class="item-price">
                  NLE {{ formatPrice(item.price) }}
                </div>
                <button class="btn btn-primary" (click)="addToCart(item)">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="filteredItems().length === 0" class="no-results">
          <h3>No items found</h3>
          <p>Try adjusting your search or filter criteria</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .menu-container {
      min-height: 100vh;
      padding: 2rem 0;
      background-color: var(--bs-light, #f8f9fa);
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
    }

    .menu-header {
      text-align: center;
      margin-bottom: 3rem;
    }

    .menu-header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--bs-dark, #212529);
      margin-bottom: 0.5rem;
    }

    .menu-header p {
      font-size: 1.125rem;
      color: var(--bs-secondary, #6c757d);
    }

    .menu-filters {
      margin-bottom: 2rem;
    }

    .search-box {
      margin-bottom: 1.5rem;
    }

    .search-box input {
      width: 100%;
      max-width: 400px;
      margin: 0 auto;
      display: block;
      padding: 0.75rem 1rem;
      border: 1px solid var(--bs-border-color, #dee2e6);
      border-radius: 0.5rem;
      font-size: 1rem;
    }

    .category-filters {
      display: flex;
      gap: 0.5rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    .menu-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .menu-item-card {
      background: white;
      border-radius: 1rem;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .menu-item-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .item-image {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .item-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .item-badges {
      position: absolute;
      top: 0.5rem;
      right: 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .badge {
      padding: 0.25rem 0.5rem;
      border-radius: 1rem;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .badge-success {
      background-color: var(--bs-success, #198754);
      color: white;
    }

    .badge-warning {
      background-color: var(--bs-warning, #ffc107);
      color: var(--bs-dark, #212529);
    }

    .item-content {
      padding: 1.5rem;
    }

    .item-name {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--bs-dark, #212529);
    }

    .item-description {
      color: var(--bs-secondary, #6c757d);
      margin-bottom: 1rem;
      line-height: 1.5;
    }

    .item-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      font-size: 0.875rem;
    }

    .item-rating {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .rating-stars {
      color: var(--bs-warning, #ffc107);
    }

    .rating-value {
      color: var(--bs-secondary, #6c757d);
    }

    .item-category {
      color: var(--bs-secondary, #6c757d);
      font-weight: 500;
    }

    .item-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .item-price {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--bs-primary, #0d6efd);
    }

    .btn {
      padding: 0.5rem 1rem;
      border-radius: 0.5rem;
      border: none;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-primary {
      background-color: var(--bs-primary, #0d6efd);
      color: white;
    }

    .btn-primary:hover {
      background-color: var(--bs-primary-dark, #0b5ed7);
    }

    .btn-outline-primary {
      background-color: transparent;
      color: var(--bs-primary, #0d6efd);
      border: 1px solid var(--bs-primary, #0d6efd);
    }

    .btn-outline-primary:hover {
      background-color: var(--bs-primary, #0d6efd);
      color: white;
    }

    .no-results {
      text-align: center;
      padding: 3rem 0;
      color: var(--bs-secondary, #6c757d);
    }

    @media (max-width: 768px) {
      .menu-grid {
        grid-template-columns: 1fr;
      }

      .category-filters {
        justify-content: flex-start;
        overflow-x: auto;
        padding-bottom: 0.5rem;
      }

      .item-footer {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }
    }
  `]
})
export class MenuComponent {
  private readonly menuService = inject(MenuService);
  private readonly cartService = inject(CartService);
  
  searchTerm = '';
  selectedCategory = signal('all');
  isLoading = signal(false);
  
  categories: Category[] = [
    { id: 'all', name: 'All', slug: 'all' },
    { id: 'appetizers', name: 'Appetizers', slug: 'appetizers' },
    { id: 'main-courses', name: 'Main Courses', slug: 'main-courses' },
    { id: 'desserts', name: 'Desserts', slug: 'desserts' },
    { id: 'beverages', name: 'Beverages', slug: 'beverages' }
  ];

  menuItems: MenuItem[] = [
    {
      id: '1',
      name: 'Jollof Rice with Chicken',
      description: 'Aromatic rice cooked with tomatoes, spices, and tender chicken pieces',
      price: 25000,
      category: 'main-courses',
      rating: 4.8,
      isSpicy: true
    },
    {
      id: '2',
      name: 'Grilled Fish with Attieke',
      description: 'Fresh fish grilled to perfection, served with cassava couscous',
      price: 35000,
      category: 'main-courses',
      rating: 4.9
    },
    {
      id: '3',
      name: 'Pepper Soup',
      description: 'Spicy traditional soup with meat and local spices',
      price: 18000,
      category: 'appetizers',
      rating: 4.7,
      isSpicy: true
    },
    {
      id: '4',
      name: 'Cassava Leaves with Rice',
      description: 'Traditional Sierra Leonean dish with cassava leaves and rice',
      price: 22000,
      category: 'main-courses',
      rating: 4.6,
      isVegetarian: true
    },
    {
      id: '5',
      name: 'Fried Plantain',
      description: 'Sweet plantains fried to golden perfection',
      price: 8000,
      category: 'appetizers',
      rating: 4.5,
      isVegetarian: true
    },
    {
      id: '6',
      name: 'Palm Wine',
      description: 'Traditional fermented palm wine',
      price: 5000,
      category: 'beverages',
      rating: 4.3
    }
  ];

  filteredItems = signal<MenuItem[]>(this.menuItems);

  selectCategory(categoryId: string): void {
    this.selectedCategory.set(categoryId);
    this.filterItems();
  }

  filterItems(): void {
    let filtered = this.menuItems;

    // Filter by category
    if (this.selectedCategory() !== 'all') {
      filtered = filtered.filter(item => item.category === this.selectedCategory());
    }

    // Filter by search term
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)
      );
    }

    this.filteredItems.set(filtered);
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : 'Unknown';
  }

  formatPrice(price: number): string {
    return price.toLocaleString();
  }

  addToCart(item: MenuItem): void {
    this.cartService.addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      image: item.imageUrl,
      category: item.category
    });

    // Show success message
    Swal.fire({
      icon: 'success',
      title: 'Added to Cart!',
      text: `${item.name} has been added to your cart.`,
      timer: 1500,
      showConfirmButton: false,
      background: 'var(--nova-bg-primary)',
      color: 'var(--nova-text-primary)',
      iconColor: 'var(--nova-success)',
      customClass: {
        popup: 'nova-alert'
      }
    });
  }
}