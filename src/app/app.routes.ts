import { Routes } from '@angular/router';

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
  {
    path: 'home',
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.DashboardPage),
  },
  {
    path: 'jars',
    loadComponent: () => import('./jars/jars').then((m) => m.JarsPage),
  },
  {
    path: 'income',
    loadComponent: () => import('./income/income').then((m) => m.IncomePage),
  },
  {
    path: 'expense',
    loadComponent: () => import('./expense/expense').then((m) => m.ExpensePage),
  },
  {
    path: 'transfer',
    loadComponent: () => import('./transfer/transfer').then((m) => m.TransferPage),
  },
  {
    path: 'stats',
    loadComponent: () => import('./analytics/analytics').then((m) => m.AnalyticsPage),
  },
  {
    path: 'admin/users',
    loadComponent: () => import('./admin/users/users').then((m) => m.UsersPage),
  },
  {
    path: 'admin/templates',
    loadComponent: () => import('./admin/templates/templates').then((m) => m.TemplatesPage),
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
