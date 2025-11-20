import { Injectable, signal, computed } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, map } from 'rxjs/operators';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  addresses?: Address[];
  preferences?: UserPreferences;
  createdAt: Date;
}

export interface Address {
  id: string;
  type: 'home' | 'work' | 'other';
  street: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault: boolean;
}

export interface UserPreferences {
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  dietary: string[];
  language: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly _currentUser = signal<User | null>(null);
  private readonly _isLoading = signal(false);
  private readonly _isAuthenticated = computed(() => this._currentUser() !== null);

  // Public readonly signals
  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly isAuthenticated = this._isAuthenticated;

  constructor() {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    try {
      const userData = localStorage.getItem('nova_user');
      const token = localStorage.getItem('nova_token');
      
      if (userData && token) {
        const user = JSON.parse(userData);
        this._currentUser.set(user);
      }
    } catch (error) {
      console.error('Error loading user from storage:', error);
      this.clearStorage();
    }
  }

  private saveUserToStorage(user: User, token: string, refreshToken: string): void {
    try {
      localStorage.setItem('nova_user', JSON.stringify(user));
      localStorage.setItem('nova_token', token);
      localStorage.setItem('nova_refresh_token', refreshToken);
    } catch (error) {
      console.error('Error saving user to storage:', error);
    }
  }

  private clearStorage(): void {
    localStorage.removeItem('nova_user');
    localStorage.removeItem('nova_token');
    localStorage.removeItem('nova_refresh_token');
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    this._isLoading.set(true);

    // Mock API call - replace with actual HTTP request
    return this.mockLogin(credentials).pipe(
      map(response => {
        this._currentUser.set(response.user);
        this.saveUserToStorage(response.user, response.token, response.refreshToken);
        this._isLoading.set(false);
        return response;
      })
    );
  }

  register(data: RegisterData): Observable<AuthResponse> {
    this._isLoading.set(true);

    // Mock API call - replace with actual HTTP request
    return this.mockRegister(data).pipe(
      map(response => {
        this._currentUser.set(response.user);
        this.saveUserToStorage(response.user, response.token, response.refreshToken);
        this._isLoading.set(false);
        return response;
      })
    );
  }

  logout(): void {
    this._currentUser.set(null);
    this.clearStorage();
  }

  updateProfile(updates: Partial<User>): Observable<User> {
    const currentUser = this._currentUser();
    if (!currentUser) {
      return throwError(() => new Error('No user logged in'));
    }

    this._isLoading.set(true);

    // Mock API call - replace with actual HTTP request
    return of({ ...currentUser, ...updates }).pipe(
      delay(1000),
      map(updatedUser => {
        this._currentUser.set(updatedUser);
        const token = localStorage.getItem('nova_token') || '';
        const refreshToken = localStorage.getItem('nova_refresh_token') || '';
        this.saveUserToStorage(updatedUser, token, refreshToken);
        this._isLoading.set(false);
        return updatedUser;
      })
    );
  }

  // Mock API methods - replace with actual HTTP calls
  private mockLogin(credentials: LoginCredentials): Observable<AuthResponse> {
    return of(null).pipe(
      delay(1500),
      map(() => {
        // Mock validation
        if (credentials.email === 'demo@nova.sl' && credentials.password === 'demo123') {
          return {
            user: {
              id: '1',
              email: credentials.email,
              firstName: 'Demo',
              lastName: 'User',
              phone: '+232 76 123 456',
              avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
              addresses: [
                {
                  id: '1',
                  type: 'home' as const,
                  street: '15 Siaka Stevens Street',
                  city: 'Freetown',
                  state: 'Western Area',
                  zipCode: '00000',
                  isDefault: true
                }
              ],
              preferences: {
                notifications: {
                  email: true,
                  sms: true,
                  push: true
                },
                dietary: [],
                language: 'en'
              },
              createdAt: new Date('2024-01-01')
            },
            token: 'mock-jwt-token',
            refreshToken: 'mock-refresh-token'
          };
        } else {
          throw new Error('Invalid email or password');
        }
      })
    );
  }

  private mockRegister(data: RegisterData): Observable<AuthResponse> {
    return of(null).pipe(
      delay(2000),
      map(() => {
        // Mock validation
        if (data.email === 'existing@nova.sl') {
          throw new Error('Email already exists');
        }

        return {
          user: {
            id: Math.random().toString(36).substr(2, 9),
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            addresses: [],
            preferences: {
              notifications: {
                email: true,
                sms: false,
                push: true
              },
              dietary: [],
              language: 'en'
            },
            createdAt: new Date()
          },
          token: 'mock-jwt-token',
          refreshToken: 'mock-refresh-token'
        };
      })
    );
  }

  // Utility methods
  getToken(): string | null {
    return localStorage.getItem('nova_token');
  }

  getFullName(): string {
    const user = this._currentUser();
    return user ? `${user.firstName} ${user.lastName}` : '';
  }

  getInitials(): string {
    const user = this._currentUser();
    return user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : '';
  }
}