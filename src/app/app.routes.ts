import { Routes } from '@angular/router';
import { adminGuard, guestGuard } from './core/admin.guard';

export const routes: Routes = [
  // ---------------- Public website (no login) ----------------
  {
    path: '',
    loadComponent: () => import('./public/public-layout').then(m => m.PublicLayout),
    children: [
      { path: '', loadComponent: () => import('./shared/landing/landing').then(m => m.Landing) },
      { path: 'projects', loadComponent: () => import('./pages/project-list/project-list').then(m => m.ProjectList) },
      { path: 'projects/:slug', loadComponent: () => import('./pages/project-detail/project-detail').then(m => m.ProjectDetail) },
      { path: 'page/:slug', loadComponent: () => import('./pages/content-page/content-page').then(m => m.ContentPage) },
    ],
  },

  // ---------------- Draft preview (admin only, never public) ----------------
  {
    path: 'preview/:key',
    canActivate: [adminGuard],
    loadComponent: () => import('./public/preview-host').then(m => m.PreviewHost),
  },

  // ---------------- Admin authentication ----------------
  { path: 'admin/login', canActivate: [guestGuard], loadComponent: () => import('./admin/auth/login').then(m => m.AdminLogin) },
  { path: 'admin/forgot-password', loadComponent: () => import('./admin/auth/forgot-password').then(m => m.ForgotPassword) },
  { path: 'admin/reset-password', loadComponent: () => import('./admin/auth/reset-password').then(m => m.ResetPassword) },

  // ---------------- Admin dashboard ----------------
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin/layout/admin-layout').then(m => m.AdminLayout),
    loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES),
  },

  { path: '**', redirectTo: '' },
];
