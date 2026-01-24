import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated) {
    // Get slug from route if available
    const slug = route.paramMap.get('slug') || route.parent?.paramMap.get('slug');

    if (slug && slug !== 'spradmin') {
      router.navigate(['/', slug, 'login']);
    } else {
      router.navigate(['/spradmin/login']);
    }
    return false;
  }

  // Get slug from route
  const slug = route.paramMap.get('slug') || route.parent?.paramMap.get('slug');

  // SuperAdmin can only access /spradmin routes
  if (auth.isSuperAdmin) {
    if (slug && slug !== 'spradmin') {
      router.navigate(['/spradmin/dashboard']);
      return false;
    }
    return true;
  }

  // Tenant users can only access their own tenant
  if (slug && slug !== 'spradmin') {
    const userTenantSlug = auth.tenantSlug;
    if (userTenantSlug && slug !== userTenantSlug) {
      // User trying to access a different tenant - redirect to their own
      router.navigate(['/', userTenantSlug, 'dashboard']);
      return false;
    }
  }

  return true;
};

export const noAuthGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated) {
    return true;
  }

  // Get slug from route if available
  const slug = route.paramMap.get('slug') || route.parent?.paramMap.get('slug');

  // Redirect based on role and context
  if (auth.isSuperAdmin) {
    router.navigate(['/spradmin/dashboard']);
  } else if (slug && slug !== 'spradmin') {
    router.navigate(['/', slug, 'dashboard']);
  } else if (auth.tenantSlug) {
    router.navigate(['/', auth.tenantSlug, 'dashboard']);
  } else {
    router.navigate(['/spradmin/dashboard']);
  }

  return false;
};
