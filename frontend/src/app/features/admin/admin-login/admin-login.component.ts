import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.scss'
})
export class AdminLoginComponent {
  credentials = signal({
    username: '',
    password: ''
  });
  
  loading = signal(false);
  error = signal('');

  constructor(
    private adminService: AdminService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.credentials().username || !this.credentials().password) {
      this.error.set('Please enter both username and password');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.adminService.login(this.credentials()).subscribe({
      next: (response) => {
        localStorage.setItem('admin_token', response.token);
        this.router.navigate(['/admin/dashboard']);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Login failed. Please try again.');
        this.loading.set(false);
      }
    });
  }

  updateCredentials(field: 'username' | 'password', value: string): void {
    this.credentials.update(creds => ({
      ...creds,
      [field]: value
    }));
  }
}