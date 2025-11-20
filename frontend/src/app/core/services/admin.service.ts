import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  restaurant: string;
  available: boolean;
  ingredients: string[];
  allergens: string[];
  preparationTime: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  image: string;
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  minimumOrder: number;
  cuisine: string[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  active: boolean;
  sortOrder: number;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:8080/api/admin';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  private currentAdminSubject = new BehaviorSubject<any>(null);

  // Signals for reactive state management
  menuItems = signal<MenuItem[]>([]);
  restaurants = signal<Restaurant[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(false);

  // Computed values
  activeMenuItems = computed(() => 
    this.menuItems().filter(item => item.available)
  );
  
  activeRestaurants = computed(() => 
    this.restaurants().filter(restaurant => restaurant.active)
  );

  activeCategories = computed(() => 
    this.categories().filter(category => category.active)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  );

  constructor(private http: HttpClient) {
    this.checkAuthStatus();
    this.loadInitialData();
  }

  // Authentication
  login(credentials: { username: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, credentials);
  }

  logout(): void {
    localStorage.removeItem('admin_token');
    this.isAuthenticatedSubject.next(false);
    this.currentAdminSubject.next(null);
  }

  isAuthenticated(): Observable<boolean> {
    return this.isAuthenticatedSubject.asObservable();
  }

  getCurrentAdmin(): Observable<any> {
    return this.currentAdminSubject.asObservable();
  }

  private checkAuthStatus(): void {
    const token = localStorage.getItem('admin_token');
    if (token) {
      // Verify token with backend
      this.http.get(`${this.apiUrl}/auth/verify`).subscribe({
        next: (admin) => {
          this.isAuthenticatedSubject.next(true);
          this.currentAdminSubject.next(admin);
        },
        error: () => {
          this.logout();
        }
      });
    }
  }

  // Menu Items CRUD
  createMenuItem(menuItem: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>): Observable<MenuItem> {
    return this.http.post<MenuItem>(`${this.apiUrl}/menu-items`, menuItem);
  }

  updateMenuItem(id: string, menuItem: Partial<MenuItem>): Observable<MenuItem> {
    return this.http.put<MenuItem>(`${this.apiUrl}/menu-items/${id}`, menuItem);
  }

  deleteMenuItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/menu-items/${id}`);
  }

  getMenuItems(): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.apiUrl}/menu-items`);
  }

  // Restaurants CRUD
  createRestaurant(restaurant: Omit<Restaurant, 'id' | 'createdAt' | 'updatedAt'>): Observable<Restaurant> {
    return this.http.post<Restaurant>(`${this.apiUrl}/restaurants`, restaurant);
  }

  updateRestaurant(id: string, restaurant: Partial<Restaurant>): Observable<Restaurant> {
    return this.http.put<Restaurant>(`${this.apiUrl}/restaurants/${id}`, restaurant);
  }

  deleteRestaurant(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/restaurants/${id}`);
  }

  getRestaurants(): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(`${this.apiUrl}/restaurants`);
  }

  // Categories CRUD
  createCategory(category: Omit<Category, 'id'>): Observable<Category> {
    return this.http.post<Category>(`${this.apiUrl}/categories`, category);
  }

  updateCategory(id: string, category: Partial<Category>): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/categories/${id}`, category);
  }

  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/categories/${id}`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/categories`);
  }

  // Load initial data
  private loadInitialData(): void {
    this.loading.set(true);
    
    // Load all data in parallel
    Promise.all([
      this.getMenuItems().toPromise(),
      this.getRestaurants().toPromise(),
      this.getCategories().toPromise()
    ]).then(([menuItems, restaurants, categories]) => {
      this.menuItems.set(menuItems || []);
      this.restaurants.set(restaurants || []);
      this.categories.set(categories || []);
      this.loading.set(false);
    }).catch(() => {
      this.loading.set(false);
    });
  }

  // Refresh data
  refreshData(): void {
    this.loadInitialData();
  }

  // Utility methods
  getMenuItemsByCategory(categoryId: string): MenuItem[] {
    return this.menuItems().filter(item => item.category === categoryId);
  }

  getMenuItemsByRestaurant(restaurantId: string): MenuItem[] {
    return this.menuItems().filter(item => item.restaurant === restaurantId);
  }
}