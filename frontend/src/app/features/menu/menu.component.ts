import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CardComponent } from '../../shared/components/card/card.component';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { NleCurrencyPipe } from '../../shared/pipes/currency.pipe';
import { CurrencyService } from '../../core/services/currency.service';
import { CartService } from '../../core/services/cart.service';
import { MatIconModule } from '@angular/material/icon';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  restaurant: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  isVegetarian: boolean;
  isSpicy: boolean;
  preparationTime: string;
  available: boolean;
  badge?: string;
}

interface MenuCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  itemCount: number;
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    CardComponent,
    LoadingComponent,
    NleCurrencyPipe,
    MatIconModule
  ],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss'
})
export class MenuComponent implements OnInit {
  // Lucide icons
  // Icon classes for template
  readonly searchIcon = 'search';
  readonly filterIcon = 'filter';
  readonly starIcon = 'star';
  readonly plusIcon = 'plus';
  readonly minusIcon = 'minus';

  // Component state
  loading = false;
  searchQuery = '';
  selectedCategory = 'all';
  sortBy = 'popular';

  // Menu data
  categories: MenuCategory[] = [
    {
      id: 'all',
      name: 'All Items',
      description: 'Browse all available dishes',
      icon: '🍽️',
      itemCount: 24
    },
    {
      id: 'traditional',
      name: 'Traditional',
      description: 'Authentic Sierra Leonean cuisine',
      icon: '🥘',
      itemCount: 8
    },
    {
      id: 'rice-dishes',
      name: 'Rice Dishes',
      description: 'Jollof, fried rice, and more',
      icon: '🍚',
      itemCount: 6
    },
    {
      id: 'seafood',
      name: 'Seafood',
      description: 'Fresh from the Atlantic',
      icon: '🐟',
      itemCount: 5
    },
    {
      id: 'grilled',
      name: 'Grilled',
      description: 'BBQ and grilled specialties',
      icon: '🔥',
      itemCount: 4
    },
    {
      id: 'beverages',
      name: 'Beverages',
      description: 'Drinks and refreshments',
      icon: '🥤',
      itemCount: 6
    }
  ];

  menuItems: MenuItem[] = [
    {
      id: '1',
      name: 'Jollof Rice with Chicken',
      description: 'Perfectly seasoned jollof rice with tender grilled chicken, served with plantains',
      price: 25000,
      category: 'rice-dishes',
      restaurant: 'Mama Salone Kitchen',
      imageUrl: '/assets/images/menu/jollof-rice-chicken.jpg',
      rating: 4.9,
      reviewCount: 156,
      isVegetarian: false,
      isSpicy: true,
      preparationTime: '25-30 min',
      available: true,
      badge: 'Popular'
    },
    {
      id: '2',
      name: 'Cassava Leaves with Rice',
      description: 'Traditional Sierra Leonean cassava leaves stew with meat and fish, served with white rice',
      price: 22000,
      category: 'traditional',
      restaurant: 'Mama Salone Kitchen',
      imageUrl: '/assets/images/menu/cassava-leaves.jpg',
      rating: 4.8,
      reviewCount: 89,
      isVegetarian: false,
      isSpicy: false,
      preparationTime: '35-40 min',
      available: true
    },
    {
      id: '3',
      name: 'Grilled Fish with Attieke',
      description: 'Fresh barracuda grilled to perfection, served with attieke and spicy pepper sauce',
      price: 35000,
      originalPrice: 40000,
      category: 'seafood',
      restaurant: 'Lumley Beach Seafood',
      imageUrl: '/assets/images/menu/grilled-fish-attieke.jpg',
      rating: 4.7,
      reviewCount: 67,
      isVegetarian: false,
      isSpicy: true,
      preparationTime: '20-25 min',
      available: true,
      badge: 'Special'
    },
    {
      id: '4',
      name: 'Pepper Soup',
      description: 'Spicy and aromatic pepper soup with goat meat, perfect for any weather',
      price: 18000,
      category: 'traditional',
      restaurant: 'Freetown Grill',
      imageUrl: '/assets/images/menu/pepper-soup.jpg',
      rating: 4.6,
      reviewCount: 134,
      isVegetarian: false,
      isSpicy: true,
      preparationTime: '15-20 min',
      available: true
    },
    {
      id: '5',
      name: 'Fried Rice with Prawns',
      description: 'Colorful fried rice with fresh prawns, vegetables, and aromatic spices',
      price: 28000,
      category: 'rice-dishes',
      restaurant: 'Ocean View Restaurant',
      imageUrl: '/assets/images/menu/fried-rice-prawns.jpg',
      rating: 4.5,
      reviewCount: 78,
      isVegetarian: false,
      isSpicy: false,
      preparationTime: '20-25 min',
      available: true
    },
    {
      id: '6',
      name: 'Grilled Chicken',
      description: 'Marinated chicken grilled over charcoal, served with yam chips and salad',
      price: 24000,
      category: 'grilled',
      restaurant: 'Freetown Grill',
      imageUrl: '/assets/images/menu/grilled-chicken.jpg',
      rating: 4.4,
      reviewCount: 92,
      isVegetarian: false,
      isSpicy: false,
      preparationTime: '25-30 min',
      available: true
    }
  ];

  constructor(
    private currencyService: CurrencyService,
    public cartService: CartService
  ) {}

  ngOnInit(): void {
    // Load menu data
    this.loadMenuData();
  }

  loadMenuData(): void {
    this.loading = true;
    // Simulate API call
    setTimeout(() => {
      this.loading = false;
    }, 1000);
  }

  get filteredMenuItems(): MenuItem[] {
    let filtered = this.menuItems;

    // Filter by category
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === this.selectedCategory);
    }

    // Filter by search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.restaurant.toLowerCase().includes(query)
      );
    }

    // Sort items
    switch (this.sortBy) {
      case 'popular':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return filtered;
  }

  get totalCartItems(): number {
    return this.cartService.itemCount();
  }

  get cartTotal(): number {
    return this.cartService.summary().total;
  }

  onCategorySelect(categoryId: string): void {
    this.selectedCategory = categoryId;
  }

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery = target.value;
  }

  onSortChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.sortBy = target.value;
  }

  addToCart(item: MenuItem): void {
    if (!item.available) return;
    
    this.cartService.addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      restaurant: item.restaurant,
      imageUrl: item.imageUrl,
      isVegetarian: item.isVegetarian,
      isSpicy: item.isSpicy
    });
    console.log(`Added ${item.name} to cart`);
  }

  removeFromCart(item: MenuItem): void {
    this.cartService.removeItem(item.id);
    console.log(`Removed ${item.name} from cart`);
  }

  getCartItemCount(itemId: string): number {
    return this.cartService.getItemQuantity(itemId);
  }

  onMenuItemClick(item: MenuItem): void {
    console.log('Menu item clicked:', item.name);
    // Navigate to item details or open modal
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedCategory = 'all';
    this.sortBy = 'popular';
  }
}