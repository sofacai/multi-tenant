import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { TenantService } from '../services/tenant.service';
import { catchError, map, of } from 'rxjs';

// Guard for public tenant routes (login, register, etc.)
// Validates that the tenant exists before allowing access
export const tenantExistsGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const tenantService = inject(TenantService);
  const router = inject(Router);

  const slug = route.paramMap.get('slug') || route.parent?.paramMap.get('slug');

  // Skip validation for spradmin routes
  if (!slug || slug === 'spradmin') {
    return true;
  }

  return tenantService.checkTenantExists(slug).pipe(
    map(response => {
      if (response.exists) {
        return true;
      }
      router.navigate(['/']);
      return false;
    }),
    catchError(() => {
      router.navigate(['/']);
      return of(false);
    })
  );
};
