import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { MenuItem, MenuCategory } from '../models/menu.model';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getMenuItems(): Observable<MenuItem[]> {
    // For now, return mock data
    return of(this.getMockMenuItems());
  }

  getMenuCategories(): Observable<MenuCategory[]> {
    // For now, return mock data
    return of(this.getMockMenuCategories());
  }

  getMenuItem(id: string): Observable<MenuItem | undefined> {
    return of(this.getMockMenuItems().find(item => item.id === id));
  }

  private getMockMenuItems(): MenuItem[] {
    return [
      {
        id: '1',
        name: 'Classic Burger',
        description: 'Juicy beef patty with lettuce, tomato, and our special sauce',
        price: 12.99,
        category: 'burgers',
        image: 'assets/images/burger-classic.jpg',
        available: true,
        ingredients: ['beef patty', 'lettuce', 'tomato', 'onion', 'special sauce', 'bun'],
        allergens: ['gluten', 'dairy']
      },
      {
        id: '2',
        name: 'Margherita Pizza',
        description: 'Fresh mozzarella, tomato sauce, and basil on thin crust',
        price: 14.99,
        category: 'pizza',
        image: 'assets/images/pizza-margherita.jpg',
        available: true,
        ingredients: ['mozzarella', 'tomato sauce', 'basil', 'pizza dough'],
        allergens: ['gluten', 'dairy']
      },
      {
        id: '3',
        name: 'Caesar Salad',
        description: 'Crisp romaine lettuce with parmesan, croutons, and caesar dressing',
        price: 9.99,
        category: 'salads',
        image: 'assets/images/salad-caesar.jpg',
        available: true,
        ingredients: ['romaine lettuce', 'parmesan cheese', 'croutons', 'caesar dressing'],
        allergens: ['dairy', 'gluten']
      },
      {
        id: '4',
        name: 'Grilled Salmon',
        description: 'Fresh Atlantic salmon with lemon herb seasoning',
        price: 18.99,
        category: 'seafood',
        image: 'assets/images/salmon-grilled.jpg',
        available: true,
        ingredients: ['salmon fillet', 'lemon', 'herbs', 'olive oil'],
        allergens: ['fish']
      },
      {
        id: '5',
        name: 'Chocolate Cake',
        description: 'Rich chocolate cake with chocolate ganache',
        price: 6.99,
        category: 'desserts',
        image: 'assets/images/cake-chocolate.jpg',
        available: true,
        ingredients: ['chocolate', 'flour', 'eggs', 'butter', 'sugar'],
        allergens: ['gluten', 'dairy', 'eggs']
      }
    ];
  }

  private getMockMenuCategories(): MenuCategory[] {
    const items = this.getMockMenuItems();
    const categories = ['burgers', 'pizza', 'salads', 'seafood', 'desserts'];
    
    return categories.map(category => ({
      id: category,
      name: category.charAt(0).toUpperCase() + category.slice(1),
      description: `Delicious ${category} made fresh daily`,
      items: items.filter(item => item.category === category)
    }));
  }
}