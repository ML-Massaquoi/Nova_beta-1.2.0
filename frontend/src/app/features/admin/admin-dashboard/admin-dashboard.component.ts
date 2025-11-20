import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
  currentView = signal<'overview' | 'menu' | 'restaurants' | 'categories'>('overview');
  
  // Computed statistics
  stats = computed(() => ({
    totalMenuItems: this.adminService.menuItems().length,
    activeMenuItems: this.adminService.activeMenuItems().length,
    totalRestaurants: this.adminService.restaurants().length,
    activeRestaurants: this.adminService.activeRestaurants().length,
    totalCategories: this.adminService.categories().length,
    activeCategories: this.adminService.activeCategories().length
  }));

  constructor(
    public adminService: AdminService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check if user is authenticated
    this.adminService.isAuthenticated().subscribe(isAuth => {
      if (!isAuth) {
        this.router.navigate(['/admin/login']);
      }
    });
  }

  setView(view: 'overview' | 'menu' | 'restaurants' | 'categories'): void {
    this.currentView.set(view);
  }

  logout(): void {
    this.adminService.logout();
    this.router.navigate(['/admin/login']);
  }

  refreshData(): void {
    this.adminService.refreshData();
  }
}