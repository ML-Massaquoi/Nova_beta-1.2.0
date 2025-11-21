import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  console.log('Admin guard triggered');
  console.log('Is authenticated:', authService.isAuthenticated());
  console.log('Current user:', authService.getCurrentUser());

  // Temporary: Allow access for testing
  return true;

  // Check if user is logged in
  if (!authService.isAuthenticated()) {
    console.log('User not authenticated, redirecting to home');
    router.navigate(['/']);
    return false;
  }

  // For now, allow any authenticated user to access admin (for testing)
  // TODO: Implement proper role checking
  const user = authService.getCurrentUser();
  if (!user) {
    console.log('No user found, redirecting to home');
    router.navigate(['/']);
    return false;
  }

  // Temporary: Check if user email contains "admin" for testing
  if (user.email.toLowerCase().includes('admin')) {
    console.log('Admin access granted');
    return true;
  }

  // Show alert for non-admin users
  console.log('Access denied for user:', user.email);
  alert('Access denied: Admin privileges required');
  router.navigate(['/']);
  return false;
};