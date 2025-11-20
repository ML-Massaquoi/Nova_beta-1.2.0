import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const currentUser = authService.currentUser();

  // Add auth header if user is logged in
  if (currentUser) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${currentUser.id}` // In real app, use proper JWT token
      }
    });
    return next(authReq);
  }

  return next(req);
};