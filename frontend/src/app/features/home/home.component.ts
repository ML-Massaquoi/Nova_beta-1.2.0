import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CardComponent } from '../../shared/components/card/card.component';
import { NleCurrencyPipe } from '../../shared/pipes/currency.pipe';
import { CurrencyService } from '../../core/services/currency.service';
import { MatIconModule } from '@angular/material/icon';

interface FeaturedRestaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  imageUrl: string;
  featured: boolean;
}

interface PopularDish {
  id: string;
  name: string;
  restaurant: string;
  price: number;
  originalPrice?: number;
  rating: number;
  imageUrl: string;
  badge?: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    CardComponent, 
    NleCurrencyPipe,
    MatIconModule
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  // Material icons
  readonly starIcon = 'star';
  readonly clockIcon = 'schedule';
  readonly truckIcon = 'local_shipping';
  readonly shieldIcon = 'security';

  // Mock data for Sierra Leone context
  featuredRestaurants: FeaturedRestaurant[] = [
    {
      id: '1',
      name: 'Mama Salone Kitchen',
      cuisine: 'Traditional Sierra Leonean',
      rating: 4.8,
      deliveryTime: '25-35 min',
      deliveryFee: 0,
      imageUrl: '/assets/images/restaurants/mama-salone.jpg',
      featured: true
    },
    {
      id: '2',
      name: 'Freetown Grill',
      cuisine: 'Grilled & BBQ',
      rating: 4.6,
      deliveryTime: '30-40 min',
      deliveryFee: 5000,
      imageUrl: '/assets/images/restaurants/freetown-grill.jpg',
      featured: true
    },
    {
      id: '3',
      name: 'Lumley Beach Seafood',
      cuisine: 'Fresh Seafood',
      rating: 4.9,
      deliveryTime: '35-45 min',
      deliveryFee: 8000,
      imageUrl: '/assets/images/restaurants/lumley-seafood.jpg',
      featured: true
    }
  ];

  popularDishes: PopularDish[] = [
    {
      id: '1',
      name: 'Jollof Rice with Chicken',
      restaurant: 'Mama Salone Kitchen',
      price: 25000,
      rating: 4.9,
      imageUrl: '/assets/images/dishes/jollof-rice.jpg',
      badge: 'Popular'
    },
    {
      id: '2',
      name: 'Grilled Fish with Attieke',
      restaurant: 'Lumley Beach Seafood',
      price: 35000,
      originalPrice: 40000,
      rating: 4.8,
      imageUrl: '/assets/images/dishes/grilled-fish.jpg',
      badge: 'Special'
    },
    {
      id: '3',
      name: 'Pepper Soup',
      restaurant: 'Freetown Grill',
      price: 18000,
      rating: 4.7,
      imageUrl: '/assets/images/dishes/pepper-soup.jpg'
    },
    {
      id: '4',
      name: 'Cassava Leaves with Rice',
      restaurant: 'Mama Salone Kitchen',
      price: 22000,
      rating: 4.6,
      imageUrl: '/assets/images/dishes/cassava-leaves.jpg'
    }
  ];

  constructor(private currencyService: CurrencyService) {}

  onRestaurantClick(restaurant: FeaturedRestaurant): void {
    console.log('Restaurant clicked:', restaurant.name);
    // Navigate to restaurant details
  }

  onDishClick(dish: PopularDish): void {
    console.log('Dish clicked:', dish.name);
    // Navigate to dish details or add to cart
  }
}