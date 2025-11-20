import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { MenuComponent } from './features/menu/menu.component';
import { OrderHistoryComponent } from './features/order-history/order-history.component';
import { OrderTrackingComponent } from './features/order-tracking/order-tracking.component';
import { OrderDetailComponent } from './features/order-detail/order-detail.component';
import { ProfileComponent } from './features/profile/profile.component';
import { CartComponent } from './features/cart/cart.component';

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
    redirectTo: 'menu' // Temporary redirect until restaurants page is created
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
    path: 'profile',
    component: ProfileComponent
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
