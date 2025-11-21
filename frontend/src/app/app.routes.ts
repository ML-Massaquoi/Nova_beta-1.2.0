import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { MenuComponent } from './features/menu/menu.component';
import { CartComponent } from './features/cart/cart.component';
import { OrderHistoryComponent } from './features/order-history/order-history.component';
import { OrderDetailComponent } from './features/order-detail/order-detail.component';
import { OrderTrackingComponent } from './features/order-tracking/order-tracking.component';
import { AdminDashboardComponent } from './features/admin/admin-dashboard.component';
import { TestAdminComponent } from './test-admin.component';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent
  },
  {
    path: 'menu',
    component: MenuComponent
  },
  {
    path: 'restaurants',
    redirectTo: 'menu'
  },
  {
    path: 'orders',
    component: OrderHistoryComponent
  },
  {
    path: 'orders/:id',
    component: OrderDetailComponent
  },
  {
    path: 'orders/:id/track',
    component: OrderTrackingComponent
  },
  {
    path: 'admin-test',
    component: TestAdminComponent
  },
  {
    path: 'admin',
    component: TestAdminComponent,
    // Temporarily use test component instead of AdminDashboardComponent
    // component: AdminDashboardComponent,
    // canActivate: [adminGuard]
  },
  {
    path: 'profile',
    redirectTo: ''
  },
  {
    path: 'cart',
    component: CartComponent
  },
  {
    path: '**',
    redirectTo: ''
  }
];
