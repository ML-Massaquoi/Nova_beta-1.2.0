import { Injectable, signal, computed, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, map, tap, catchError } from 'rxjs/operators';
import { ApiService } from './api.service';
import Swal from 'sweetalert2';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  addresses?: Address[];
  preferences?: UserPreferences;
  roles?: string[];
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
  private readonly platformId = inject(PLATFORM_ID);
  private readonly apiService = inject(ApiService);
  private readonly _currentUser = signal<User | null>(null);
  private readonly _isLoading = signal(false);
  private readonly _isAuthenticated = computed(() => this._currentUser() !== null);

  // Public readonly signals
  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly isAuthenticated = this._isAuthenticated;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadUserFromStorage();
    }
  }

  private loadUserFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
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
    if (!isPlatformBrowser(this.platformId)) return;
    
    try {
      localStorage.setItem('nova_user', JSON.stringify(user));
      localStorage.setItem('nova_token', token);
      localStorage.setItem('nova_refresh_token', refreshToken);
    } catch (error) {
      console.error('Error saving user to storage:', error);
    }
  }

  private clearStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
    localStorage.removeItem('nova_user');
    localStorage.removeItem('nova_token');
    localStorage.removeItem('nova_refresh_token');
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    this._isLoading.set(true);

    return this.apiService.post<AuthResponse>('/auth/login', credentials).pipe(
      tap(response => {
        this._currentUser.set(response.user);
        this.saveUserToStorage(response.user, response.token, response.refreshToken);
        this._isLoading.set(false);
        
        // Show success message
        Swal.fire({
          icon: 'success',
          title: 'Welcome Back!',
          text: `Hello ${response.user.firstName}!`,
          timer: 2000,
          showConfirmButton: false,
          background: 'var(--nova-bg-primary)',
          color: 'var(--nova-text-primary)',
          iconColor: 'var(--nova-success)',
          customClass: {
            popup: 'nova-alert'
          }
        });
      }),
      catchError(error => {
        this._isLoading.set(false);
        return throwError(() => error);
      })
    );
  }

  register(data: RegisterData): Observable<AuthResponse> {
    this._isLoading.set(true);

    return this.apiService.post<AuthResponse>('/auth/register', data).pipe(
      tap(response => {
        this._currentUser.set(response.user);
        this.saveUserToStorage(response.user, response.token, response.refreshToken);
        this._isLoading.set(false);
        
        // Show success message
        Swal.fire({
          icon: 'success',
          title: 'Account Created!',
          text: `Welcome to Nova, ${response.user.firstName}!`,
          timer: 2000,
          showConfirmButton: false,
          background: 'var(--nova-bg-primary)',
          color: 'var(--nova-text-primary)',
          iconColor: 'var(--nova-success)',
          customClass: {
            popup: 'nova-alert'
          }
        });
      }),
      catchError(error => {
        this._isLoading.set(false);
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    this._currentUser.set(null);
    this.clearStorage();
  }

  verifyOtp(email: string, code: string, purpose: string = 'REGISTRATION'): Observable<void> {
    this._isLoading.set(true);
    
    return this.apiService.post<void>('/auth/otp/verify', { email, code, purpose }).pipe(
      tap(() => {
        this._isLoading.set(false);
        Swal.fire({
          icon: 'success',
          title: 'Verified!',
          text: 'Your account has been verified successfully.',
          timer: 2000,
          showConfirmButton: false,
          background: 'var(--nova-bg-primary)',
          color: 'var(--nova-text-primary)',
          iconColor: 'var(--nova-success)',
          customClass: {
            popup: 'nova-alert'
          }
        });
      }),
      catchError(error => {
        this._isLoading.set(false);
        return throwError(() => error);
      })
    );
  }

  resendOtp(email: string, purpose: string = 'REGISTRATION'): Observable<void> {
    return this.apiService.post<void>('/auth/otp/resend', { email, purpose }).pipe(
      tap(() => {
        Swal.fire({
          icon: 'info',
          title: 'OTP Sent',
          text: 'A new verification code has been sent to your email.',
          timer: 2000,
          showConfirmButton: false,
          background: 'var(--nova-bg-primary)',
          color: 'var(--nova-text-primary)',
          customClass: {
            popup: 'nova-alert'
          }
        });
      })
    );
  }

  updateProfile(updates: Partial<User>): Observable<User> {
    const currentUser = this._currentUser();
    if (!currentUser) {
      return throwError(() => new Error('No user logged in'));
    }

    this._isLoading.set(true);

    return this.apiService.patch<User>('/users/me', updates).pipe(
      tap(updatedUser => {
        this._currentUser.set(updatedUser);
        const token = isPlatformBrowser(this.platformId) ? localStorage.getItem('nova_token') || '' : '';
        const refreshToken = isPlatformBrowser(this.platformId) ? localStorage.getItem('nova_refresh_token') || '' : '';
        this.saveUserToStorage(updatedUser, token, refreshToken);
        this._isLoading.set(false);
        
        Swal.fire({
          icon: 'success',
          title: 'Profile Updated',
          text: 'Your profile has been updated successfully.',
          timer: 2000,
          showConfirmButton: false,
          background: 'var(--nova-bg-primary)',
          color: 'var(--nova-text-primary)',
          iconColor: 'var(--nova-success)',
          customClass: {
            popup: 'nova-alert'
          }
        });
      }),
      catchError(error => {
        this._isLoading.set(false);
        return throwError(() => error);
      })
    );
  }

  // Token refresh method
  refreshToken(): Observable<AuthResponse> {
    const refreshToken = isPlatformBrowser(this.platformId) ? localStorage.getItem('nova_refresh_token') : null;
    
    if (!refreshToken) {
      this.logout();
      return throwError(() => new Error('No refresh token available'));
    }

    return this.apiService.post<AuthResponse>('/auth/refresh', { refreshToken }).pipe(
      tap(response => {
        this._currentUser.set(response.user);
        this.saveUserToStorage(response.user, response.token, response.refreshToken);
      }),
      catchError(error => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  // Utility methods
  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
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

  // Role-based access methods
  hasRole(role: string): boolean {
    const user = this._currentUser();
    return user?.roles?.includes(role) || false;
  }

  isAdmin(): boolean {
    return this.hasRole('ROLE_ADMIN');
  }

  getCurrentUser(): User | null {
    return this._currentUser();
  }
}