# Arquitectura Frontend - Angular 19

## Stack Tecnológico

| Componente | Tecnología | Versión |
|------------|------------|---------|
| Framework | Angular | 19.x (Standalone) |
| UI Library | Angular Material | 19.x |
| Estilos | SCSS + CSS Variables | - |
| Estado | Signals + Services | Built-in |
| HTTP | HttpClient + Interceptors | Built-in |
| Forms | Reactive Forms | Built-in |
| Routing | Angular Router | Built-in |
| Icons | Material Icons | - |
| Charts | ngx-charts | 20.x |
| Notificaciones | ngx-toastr | 18.x |
| Testing | Jest + Cypress | - |

---

## Arquitectura: Feature-Based + Core/Shared

```
┌─────────────────────────────────────────────────────────────────┐
│                         APP MODULE                               │
│                    (Bootstrap, Routing)                          │
└─────────────────────────────────────────────────────────────────┘
         │              │                │              │
         ▼              ▼                ▼              ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│    CORE     │ │   SHARED    │ │  FEATURES   │ │   LAYOUTS   │
│  (Singles)  │ │ (Reusables) │ │  (Páginas)  │ │  (Wrappers) │
└─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘
```

---

## Estructura de Carpetas

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/                              # Singleton services, guards, interceptors
│   │   │   ├── services/
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── tenant.service.ts
│   │   │   │   ├── storage.service.ts
│   │   │   │   └── notification.service.ts
│   │   │   │
│   │   │   ├── guards/
│   │   │   │   ├── auth.guard.ts
│   │   │   │   ├── tenant.guard.ts
│   │   │   │   ├── role.guard.ts
│   │   │   │   └── guest.guard.ts
│   │   │   │
│   │   │   ├── interceptors/
│   │   │   │   ├── auth.interceptor.ts        # Agrega JWT a requests
│   │   │   │   ├── tenant.interceptor.ts      # Agrega tenant-id header
│   │   │   │   └── error.interceptor.ts       # Manejo global de errores
│   │   │   │
│   │   │   ├── models/
│   │   │   │   ├── user.model.ts
│   │   │   │   ├── tenant.model.ts
│   │   │   │   ├── api-response.model.ts
│   │   │   │   └── pagination.model.ts
│   │   │   │
│   │   │   └── core.module.ts
│   │   │
│   │   ├── shared/                            # Componentes reutilizables
│   │   │   ├── components/
│   │   │   │   ├── ui/                        # Componentes base UI
│   │   │   │   │   ├── card/
│   │   │   │   │   │   ├── card.component.ts
│   │   │   │   │   │   ├── card.component.html
│   │   │   │   │   │   └── card.component.scss
│   │   │   │   │   ├── stat-card/
│   │   │   │   │   ├── data-table/
│   │   │   │   │   │   ├── data-table.component.ts
│   │   │   │   │   │   ├── data-table.component.html
│   │   │   │   │   │   └── data-table.component.scss
│   │   │   │   │   ├── form-field/
│   │   │   │   │   ├── page-header/
│   │   │   │   │   ├── empty-state/
│   │   │   │   │   ├── loading-spinner/
│   │   │   │   │   ├── confirm-dialog/
│   │   │   │   │   └── avatar/
│   │   │   │   │
│   │   │   │   └── layout/                    # Componentes de layout
│   │   │   │       ├── sidebar/
│   │   │   │       ├── header/
│   │   │   │       ├── breadcrumb/
│   │   │   │       └── footer/
│   │   │   │
│   │   │   ├── directives/
│   │   │   │   ├── click-outside.directive.ts
│   │   │   │   └── has-role.directive.ts
│   │   │   │
│   │   │   ├── pipes/
│   │   │   │   ├── date-format.pipe.ts
│   │   │   │   ├── currency-format.pipe.ts
│   │   │   │   └── truncate.pipe.ts
│   │   │   │
│   │   │   └── shared.module.ts
│   │   │
│   │   ├── layouts/                           # Layouts de página
│   │   │   ├── admin-layout/                  # Layout para SuperAdmin
│   │   │   │   ├── admin-layout.component.ts
│   │   │   │   ├── admin-layout.component.html
│   │   │   │   └── admin-layout.routes.ts
│   │   │   │
│   │   │   ├── tenant-layout/                 # Layout para tenants
│   │   │   │   ├── tenant-layout.component.ts
│   │   │   │   ├── tenant-layout.component.html
│   │   │   │   └── tenant-layout.routes.ts
│   │   │   │
│   │   │   └── auth-layout/                   # Layout para login/register
│   │   │       ├── auth-layout.component.ts
│   │   │       └── auth-layout.component.html
│   │   │
│   │   ├── features/                          # Módulos de funcionalidad
│   │   │   ├── auth/                          # Autenticación
│   │   │   │   ├── pages/
│   │   │   │   │   ├── login/
│   │   │   │   │   ├── register/
│   │   │   │   │   ├── forgot-password/
│   │   │   │   │   └── reset-password/
│   │   │   │   ├── services/
│   │   │   │   │   └── auth-api.service.ts
│   │   │   │   └── auth.routes.ts
│   │   │   │
│   │   │   ├── super-admin/                   # Panel SuperAdmin
│   │   │   │   ├── pages/
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   ├── tenants/
│   │   │   │   │   │   ├── tenant-list/
│   │   │   │   │   │   ├── tenant-create/
│   │   │   │   │   │   └── tenant-detail/
│   │   │   │   │   ├── subscriptions/
│   │   │   │   │   └── settings/
│   │   │   │   ├── services/
│   │   │   │   │   ├── tenants-api.service.ts
│   │   │   │   │   └── subscriptions-api.service.ts
│   │   │   │   └── super-admin.routes.ts
│   │   │   │
│   │   │   ├── tenant-admin/                  # Panel Admin del Tenant
│   │   │   │   ├── pages/
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   ├── users/
│   │   │   │   │   │   ├── user-list/
│   │   │   │   │   │   ├── user-invite/
│   │   │   │   │   │   └── user-detail/
│   │   │   │   │   ├── settings/
│   │   │   │   │   └── profile/
│   │   │   │   ├── services/
│   │   │   │   │   └── users-api.service.ts
│   │   │   │   └── tenant-admin.routes.ts
│   │   │   │
│   │   │   └── notifications/
│   │   │       ├── components/
│   │   │       │   └── notification-bell/
│   │   │       └── services/
│   │   │           └── notifications-api.service.ts
│   │   │
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   │
│   ├── assets/
│   │   ├── images/
│   │   │   ├── logo.svg
│   │   │   └── empty-states/
│   │   ├── icons/
│   │   └── i18n/                              # Traducciones (futuro)
│   │
│   ├── styles/
│   │   ├── _variables.scss                    # Variables de diseño
│   │   ├── _mixins.scss                       # Mixins SCSS
│   │   ├── _typography.scss                   # Tipografía
│   │   ├── _utilities.scss                    # Clases utilitarias
│   │   ├── _forms.scss                        # Estilos de formularios
│   │   ├── _buttons.scss                      # Estilos de botones
│   │   ├── _cards.scss                        # Estilos de cards
│   │   ├── _tables.scss                       # Estilos de tablas
│   │   └── styles.scss                        # Archivo principal
│   │
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   │
│   └── index.html
│
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
```

---

## Sistema de Diseño (Design System)

### Variables SCSS

```scss
// styles/_variables.scss

// ===== COLORES =====
:root {
  // Primarios (personalizables por tenant)
  --color-primary: #3B82F6;
  --color-primary-light: #60A5FA;
  --color-primary-dark: #2563EB;

  // Secundarios
  --color-secondary: #6366F1;
  --color-secondary-light: #818CF8;
  --color-secondary-dark: #4F46E5;

  // Neutros
  --color-gray-50: #F9FAFB;
  --color-gray-100: #F3F4F6;
  --color-gray-200: #E5E7EB;
  --color-gray-300: #D1D5DB;
  --color-gray-400: #9CA3AF;
  --color-gray-500: #6B7280;
  --color-gray-600: #4B5563;
  --color-gray-700: #374151;
  --color-gray-800: #1F2937;
  --color-gray-900: #111827;

  // Estados
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-error: #EF4444;
  --color-info: #3B82F6;

  // Fondos
  --bg-primary: #FFFFFF;
  --bg-secondary: #F9FAFB;
  --bg-sidebar: #1F2937;

  // Texto
  --text-primary: #111827;
  --text-secondary: #6B7280;
  --text-muted: #9CA3AF;

  // ===== TIPOGRAFÍA =====
  --font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-size-xs: 0.75rem;    // 12px
  --font-size-sm: 0.875rem;   // 14px
  --font-size-base: 1rem;     // 16px
  --font-size-lg: 1.125rem;   // 18px
  --font-size-xl: 1.25rem;    // 20px
  --font-size-2xl: 1.5rem;    // 24px
  --font-size-3xl: 1.875rem;  // 30px

  // ===== ESPACIADO =====
  --spacing-1: 0.25rem;   // 4px
  --spacing-2: 0.5rem;    // 8px
  --spacing-3: 0.75rem;   // 12px
  --spacing-4: 1rem;      // 16px
  --spacing-5: 1.25rem;   // 20px
  --spacing-6: 1.5rem;    // 24px
  --spacing-8: 2rem;      // 32px
  --spacing-10: 2.5rem;   // 40px
  --spacing-12: 3rem;     // 48px

  // ===== BORDES =====
  --border-radius-sm: 0.25rem;
  --border-radius-md: 0.375rem;
  --border-radius-lg: 0.5rem;
  --border-radius-xl: 0.75rem;
  --border-radius-full: 9999px;

  // ===== SOMBRAS =====
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);

  // ===== BREAKPOINTS =====
  --breakpoint-sm: 640px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;

  // ===== Z-INDEX =====
  --z-dropdown: 1000;
  --z-modal: 1050;
  --z-toast: 1100;
}
```

### Mixins SCSS

```scss
// styles/_mixins.scss

// Responsive breakpoints
@mixin sm {
  @media (min-width: 640px) { @content; }
}

@mixin md {
  @media (min-width: 768px) { @content; }
}

@mixin lg {
  @media (min-width: 1024px) { @content; }
}

@mixin xl {
  @media (min-width: 1280px) { @content; }
}

// Flexbox helpers
@mixin flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

@mixin flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

// Card base
@mixin card {
  background: var(--bg-primary);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-gray-200);
}

// Truncate text
@mixin truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

---

## Routing Strategy

### Rutas Principales

```typescript
// app.routes.ts
export const routes: Routes = [
  // Rutas públicas (auth)
  {
    path: ':slug/auth',
    component: AuthLayoutComponent,
    children: [
      { path: 'login', loadComponent: () => import('./features/auth/pages/login/login.component') },
      { path: 'register/:token', loadComponent: () => import('./features/auth/pages/register/register.component') },
      { path: 'forgot-password', loadComponent: () => import('./features/auth/pages/forgot-password/forgot-password.component') },
      { path: 'reset-password/:token', loadComponent: () => import('./features/auth/pages/reset-password/reset-password.component') },
    ]
  },

  // SuperAdmin
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard, superAdminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/super-admin/pages/dashboard/dashboard.component') },
      { path: 'tenants', loadComponent: () => import('./features/super-admin/pages/tenants/tenant-list/tenant-list.component') },
      { path: 'tenants/new', loadComponent: () => import('./features/super-admin/pages/tenants/tenant-create/tenant-create.component') },
      { path: 'tenants/:id', loadComponent: () => import('./features/super-admin/pages/tenants/tenant-detail/tenant-detail.component') },
      { path: 'subscriptions', loadComponent: () => import('./features/super-admin/pages/subscriptions/subscriptions.component') },
      { path: 'settings', loadComponent: () => import('./features/super-admin/pages/settings/settings.component') },
    ]
  },

  // Tenant Admin/User
  {
    path: ':slug',
    component: TenantLayoutComponent,
    canActivate: [authGuard, tenantGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/tenant-admin/pages/dashboard/dashboard.component') },
      { path: 'users', loadComponent: () => import('./features/tenant-admin/pages/users/user-list/user-list.component') },
      { path: 'users/invite', loadComponent: () => import('./features/tenant-admin/pages/users/user-invite/user-invite.component') },
      { path: 'users/:id', loadComponent: () => import('./features/tenant-admin/pages/users/user-detail/user-detail.component') },
      { path: 'settings', loadComponent: () => import('./features/tenant-admin/pages/settings/settings.component') },
      { path: 'profile', loadComponent: () => import('./features/tenant-admin/pages/profile/profile.component') },
    ]
  },

  // Fallback
  { path: '**', redirectTo: '/admin' }
];
```

---

## Interceptors

### Auth Interceptor

```typescript
// core/interceptors/auth.interceptor.ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getAccessToken();

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // Intentar refresh token o logout
        authService.logout();
      }
      return throwError(() => error);
    })
  );
};
```

### Error Interceptor

```typescript
// core/interceptors/error.interceptor.ts
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Error inesperado';

      if (error.error?.message) {
        message = error.error.message;
      } else if (error.status === 0) {
        message = 'No se pudo conectar al servidor';
      } else if (error.status === 403) {
        message = 'No tiene permisos para esta acción';
      } else if (error.status === 404) {
        message = 'Recurso no encontrado';
      } else if (error.status >= 500) {
        message = 'Error del servidor';
      }

      notification.error(message);
      return throwError(() => error);
    })
  );
};
```

---

## Componentes Base (Ejemplos)

### Data Table Component

```typescript
// shared/components/ui/data-table/data-table.component.ts
@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatPaginatorModule, MatSortModule],
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss']
})
export class DataTableComponent<T> {
  @Input() columns: TableColumn[] = [];
  @Input() data: T[] = [];
  @Input() loading = false;
  @Input() totalCount = 0;
  @Input() pageSize = 10;
  @Input() emptyMessage = 'No hay datos para mostrar';

  @Output() pageChange = new EventEmitter<PageEvent>();
  @Output() sortChange = new EventEmitter<Sort>();
  @Output() rowClick = new EventEmitter<T>();
  @Output() actionClick = new EventEmitter<{action: string, row: T}>();
}

interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  type?: 'text' | 'date' | 'currency' | 'status' | 'actions';
  actions?: TableAction[];
}

interface TableAction {
  key: string;
  icon: string;
  label: string;
  color?: 'primary' | 'warn' | 'accent';
}
```

### Card Component

```typescript
// shared/components/ui/card/card.component.ts
@Component({
  selector: 'app-card',
  standalone: true,
  template: `
    <div class="card" [class.card--elevated]="elevated">
      <div class="card__header" *ngIf="title || headerTemplate">
        <ng-container *ngIf="title; else headerTemplate">
          <h3 class="card__title">{{ title }}</h3>
          <p class="card__subtitle" *ngIf="subtitle">{{ subtitle }}</p>
        </ng-container>
        <ng-template #headerTemplate>
          <ng-content select="[card-header]"></ng-content>
        </ng-template>
      </div>
      <div class="card__body">
        <ng-content></ng-content>
      </div>
      <div class="card__footer" *ngIf="hasFooter">
        <ng-content select="[card-footer]"></ng-content>
      </div>
    </div>
  `,
  styleUrls: ['./card.component.scss']
})
export class CardComponent {
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() elevated = false;
  @ContentChild('cardFooter') hasFooter: any;
}
```

---

## Estado con Signals

```typescript
// core/services/auth.service.ts
@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null>(null);
  private _isAuthenticated = signal(false);
  private _isLoading = signal(true);

  // Públicos como readonly
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  // Computed
  readonly isAdmin = computed(() => this._user()?.role === 'Admin');
  readonly isSuperAdmin = computed(() => this._user()?.role === 'SuperAdmin');

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/api/auth/login', credentials).pipe(
      tap(response => {
        this.storage.setTokens(response.accessToken, response.refreshToken);
        this._user.set(response.user);
        this._isAuthenticated.set(true);
      })
    );
  }
}
```

---

## Environment Config

```typescript
// environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'https://localhost:5001/api',
  oauth: {
    google: {
      clientId: 'your-google-client-id'
    },
    microsoft: {
      clientId: 'your-microsoft-client-id',
      authority: 'https://login.microsoftonline.com/common'
    }
  }
};
```

---

## Paquetes NPM Requeridos

```json
{
  "dependencies": {
    "@angular/animations": "^19.0.0",
    "@angular/cdk": "^19.0.0",
    "@angular/common": "^19.0.0",
    "@angular/compiler": "^19.0.0",
    "@angular/core": "^19.0.0",
    "@angular/forms": "^19.0.0",
    "@angular/material": "^19.0.0",
    "@angular/platform-browser": "^19.0.0",
    "@angular/platform-browser-dynamic": "^19.0.0",
    "@angular/router": "^19.0.0",
    "@swimlane/ngx-charts": "^20.0.0",
    "ngx-toastr": "^18.0.0",
    "rxjs": "~7.8.0",
    "tslib": "^2.3.0",
    "zone.js": "~0.14.0"
  },
  "devDependencies": {
    "@angular/cli": "^19.0.0",
    "@angular/compiler-cli": "^19.0.0",
    "@types/jest": "^29.0.0",
    "jest": "^29.0.0",
    "jest-preset-angular": "^13.0.0",
    "cypress": "^13.0.0",
    "typescript": "~5.2.0"
  }
}
```
