import { Routes } from '@angular/router';
import { authGuard, noAuthGuard } from './core/guards/auth.guard';
import { superAdminGuard, adminGuard } from './core/guards/role.guard';
import { tenantExistsGuard } from './core/guards/tenant.guard';

export const routes: Routes = [
  // ==========================================
  // SUPERADMIN ROUTES (/spradmin)
  // ==========================================
  {
    path: 'spradmin',
    children: [
      {
        path: 'login',
        canActivate: [noAuthGuard],
        loadComponent: () => import('./features/auth/superadmin-login/superadmin-login.component').then(m => m.SuperAdminLoginComponent)
      },
      {
        path: '',
        canActivate: [authGuard, superAdminGuard],
        loadComponent: () => import('./shared/components/layout/layout.component').then(m => m.LayoutComponent),
        children: [
          {
            path: 'dashboard',
            loadComponent: () => import('./features/admin/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
          },
          {
            path: 'tenants',
            loadComponent: () => import('./features/admin/tenants/tenants-list.component').then(m => m.TenantsListComponent)
          },
          {
            path: 'tenants/:id',
            loadComponent: () => import('./features/admin/tenants/tenant-detail.component').then(m => m.TenantDetailComponent)
          },
          {
            path: 'plans',
            loadComponent: () => import('./features/admin/plans/plans-list.component').then(m => m.PlansListComponent)
          },
          {
            path: 'invoices',
            loadComponent: () => import('./features/admin/invoices/invoices-list.component').then(m => m.InvoicesListComponent)
          },
          {
            path: 'notifications',
            loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent)
          },
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
      }
    ]
  },

  // ==========================================
  // TENANT ROUTES (/:slug)
  // ==========================================
  {
    path: ':slug',
    canActivate: [tenantExistsGuard],
    children: [
      // Public tenant routes
      {
        path: 'login',
        canActivate: [noAuthGuard],
        loadComponent: () => import('./features/auth/tenant-login/tenant-login.component').then(m => m.TenantLoginComponent)
      },
      {
        path: 'register/:token',
        canActivate: [noAuthGuard],
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
      },
      {
        path: 'forgot-password',
        canActivate: [noAuthGuard],
        loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
      },
      {
        path: 'reset-password',
        canActivate: [noAuthGuard],
        loadComponent: () => import('./features/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent)
      },
      // Protected tenant routes with layout
      {
        path: '',
        canActivate: [authGuard],
        loadComponent: () => import('./shared/components/layout/layout.component').then(m => m.LayoutComponent),
        children: [
          {
            path: 'dashboard',
            loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
          },
          {
            path: 'users',
            canActivate: [adminGuard],
            loadComponent: () => import('./features/users/users-list.component').then(m => m.UsersListComponent)
          },
          {
            path: 'settings',
            canActivate: [adminGuard],
            loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
          },
          {
            path: 'profile',
            loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent)
          },
          {
            path: 'notifications',
            loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent)
          },
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
      }
    ]
  },

  // ==========================================
  // ROOT & FALLBACK
  // ==========================================
  {
    path: 'unauthorized',
    loadComponent: () => import('./features/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent)
  },
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: '**',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent)
  }
];
