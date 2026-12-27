import { Routes } from '@angular/router';
import { adminGuard } from './core/admin/admin-guard';
import { authGuard } from './core/auth/auth-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then((m) => m.LoginPage),
  },
  // Các trang chính nằm trong khung có menu trái và thanh tab dưới
  {
    path: '',
    loadComponent: () => import('./shell/shell').then((m) => m.ShellPage),
    children: [
      {
        path: 'home',
        canActivate: [authGuard],
        loadComponent: () => import('./dashboard/dashboard').then((m) => m.DashboardPage),
      },
      {
        path: 'jars',
        canActivate: [authGuard],
        loadComponent: () => import('./jars/jars').then((m) => m.JarsPage),
      },
      {
        path: 'income',
        canActivate: [authGuard],
        loadComponent: () => import('./income/income').then((m) => m.IncomePage),
      },
      {
        path: 'expense',
        canActivate: [authGuard],
        loadComponent: () => import('./expense/expense').then((m) => m.ExpensePage),
      },
      {
        path: 'transfer',
        canActivate: [authGuard],
        loadComponent: () => import('./transfer/transfer').then((m) => m.TransferPage),
      },
      {
        path: 'stats',
        canActivate: [authGuard],
        loadComponent: () => import('./analytics/analytics').then((m) => m.AnalyticsPage),
      },
    ],
  },
  // Hai trang quản trị dùng chung khung, menu chỉ có trang quản trị
  {
    path: 'admin',
    loadComponent: () => import('./shell/shell').then((m) => m.ShellPage),
    data: { admin: true },
    children: [
      {
        path: 'users',
        canActivate: [adminGuard],
        loadComponent: () => import('./admin/users/users').then((m) => m.UsersPage),
      },
      {
        path: 'templates',
        canActivate: [adminGuard],
        loadComponent: () => import('./admin/templates/templates').then((m) => m.TemplatesPage),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
