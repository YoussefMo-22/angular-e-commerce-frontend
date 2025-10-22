import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Register } from './register/register';
import { NotFound } from './not-found/not-found';
import { Unauthorized } from './unauthorized/unauthorized';
import { ServerError } from './server-error/server-error';
import { adminGuard } from './core/guards/admin-guard';
import { userGuard } from './core/guards/user-guard';
import { Layout } from './layout/layout';
import { HomeComponent } from './layout/home/home';
import { ShopComponent } from './layout/shop/shop';
import { ProductDetailsComponent } from './layout/product-details/product-details';
import { CartComponent } from './layout/cart/cart';
import { OrdersComponent } from './layout/orders/orders';
import { ProfileComponent } from './layout/profile/profile';

export const routes: Routes = [
  {
    path: '', component: Layout,
    children: [
      {path: '', redirectTo: 'home', pathMatch: 'full'},
      {path: 'home', component: HomeComponent},
      { path: 'shop', component: ShopComponent },
      { path: 'products/:slug', component: ProductDetailsComponent },
      { path: 'cart', component: CartComponent, canActivate: [userGuard]},
      { path: 'orders', component: OrdersComponent, canActivate: [userGuard]},
      { path: 'profile', component: ProfileComponent, canActivate: [userGuard]},
    ]
  },
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard), canActivate: [adminGuard],
    children: [
      {
        path: 'users', loadComponent: () => import('./dashboard/users/users').then(m => m.Users)
      },
      {
        path: 'products', loadComponent: () => import('./dashboard/products/products').then(m => m.Products)
      },
      {
        path: 'products/:slug', loadComponent: () => import('./dashboard/products/product-details/product-details').then(m => m.ProductDetails)
      },
      {
        path: 'categories', loadComponent: () => import('./dashboard/categories/categories').then(m => m.Categories)
      },
      {
        path: 'orders', loadComponent: () => import('./dashboard/orders/orders').then(m => m.Orders)
      },
      {
        path: 'testimonials', loadComponent: () => import('./dashboard/testimonials/testimonials').then(m => m.Testimonials)
      },
      {
        path: 'fqa', loadComponent: () => import('./dashboard/fqa/fqa').then(m => m.Fqa)
      },
      {
        path: '', redirectTo: 'users', pathMatch: 'full'
      }
    ]
  },

  { path: 'not-found', component: NotFound },
  { path: 'unauthorized', component: Unauthorized },
  { path: 'server-error', component: ServerError },
  { path: '**', component: NotFound }
];
