import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services';

@Component({
  selector: 'app-superadmin-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="auth-container">
      <!-- Left Panel - Branding -->
      <div class="auth-branding">
        <div class="branding-content">
          <div class="logo">
            <div class="logo-icon">
              <mat-icon>admin_panel_settings</mat-icon>
            </div>
            <span class="logo-text">SaaS Factory</span>
          </div>
          <h1>Panel de Administracion</h1>
          <p>Acceso exclusivo para administradores de la plataforma. Gestiona tenants, planes y facturacion.</p>
          <div class="features">
            <div class="feature">
              <mat-icon>check_circle</mat-icon>
              <span>Gestion de tenants</span>
            </div>
            <div class="feature">
              <mat-icon>check_circle</mat-icon>
              <span>Control de planes</span>
            </div>
            <div class="feature">
              <mat-icon>check_circle</mat-icon>
              <span>Facturacion global</span>
            </div>
          </div>
        </div>
        <div class="branding-footer">
          <p>&copy; 2025 SaaS Factory. Todos los derechos reservados.</p>
        </div>
      </div>

      <!-- Right Panel - Form -->
      <div class="auth-form-panel">
        <div class="auth-form-container">
          <div class="form-header">
            <div class="admin-badge">
              <mat-icon>shield</mat-icon>
              <span>SuperAdmin</span>
            </div>
            <h2>Acceso Administrativo</h2>
            <p>Ingresa tus credenciales de administrador</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label class="form-label">Email</label>
              <div class="input-wrapper">
                <mat-icon class="input-icon">email</mat-icon>
                <input type="email" class="form-control" formControlName="email" placeholder="admin&#64;saasfactory.com">
              </div>
              @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
                <span class="error-text">El email es requerido</span>
              }
              @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                <span class="error-text">Email invalido</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Contrasena</label>
              <div class="input-wrapper">
                <mat-icon class="input-icon">lock</mat-icon>
                <input [type]="hidePassword ? 'password' : 'text'" class="form-control" formControlName="password" placeholder="Tu contrasena">
                <button type="button" class="toggle-password" (click)="hidePassword = !hidePassword">
                  <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
              @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
                <span class="error-text">La contrasena es requerida</span>
              }
            </div>

            <button type="submit" class="btn-submit" [disabled]="loading || form.invalid">
              @if (loading) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                Ingresar al Panel
              }
            </button>
          </form>

          <div class="demo-box">
            <div class="demo-title">
              <mat-icon>info</mat-icon>
              <span>Credenciales de prueba</span>
            </div>
            <div class="demo-item">
              superadmin&#64;saasfactory.com / SuperAdmin123!
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
      background: var(--bg-body);
    }

    /* Left Branding Panel - Dark Theme for Admin */
    .auth-branding {
      flex: 1;
      background: linear-gradient(135deg, var(--sidebar-bg) 0%, #1a1f36 100%);
      padding: var(--space-8);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: -50%;
        right: -50%;
        width: 100%;
        height: 100%;
        background: radial-gradient(circle, rgba(91,107,255,0.15) 0%, transparent 70%);
        pointer-events: none;
      }

      &::after {
        content: '';
        position: absolute;
        bottom: -30%;
        left: -30%;
        width: 80%;
        height: 80%;
        background: radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%);
        pointer-events: none;
      }
    }

    .branding-content {
      position: relative;
      z-index: 1;
      max-width: 420px;
      text-align: center;
    }

    .branding-footer {
      position: absolute;
      bottom: var(--space-8);
      left: 0;
      right: 0;
      text-align: center;
      z-index: 1;

      p {
        color: rgba(255,255,255,0.4);
        font-size: 0.8125rem;
        margin: 0;
      }
    }

    .logo {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-3);
      margin-bottom: var(--space-6);
    }

    .logo-icon {
      width: 48px;
      height: 48px;
      background: rgba(91,107,255,0.2);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;

      mat-icon {
        color: var(--primary);
        font-size: 28px;
        width: 28px;
        height: 28px;
      }
    }

    .logo-text {
      font-size: 1.5rem;
      font-weight: 700;
      color: white;
    }

    .auth-branding h1 {
      font-size: 2.5rem;
      font-weight: 700;
      color: white;
      line-height: 1.2;
      margin-bottom: var(--space-4);
    }

    .auth-branding > .branding-content > p {
      font-size: 1.125rem;
      color: rgba(255,255,255,0.7);
      line-height: 1.6;
      margin-bottom: var(--space-6);
    }

    .features {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      align-items: center;
    }

    .feature {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      color: rgba(255,255,255,0.8);
      font-size: 1rem;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        color: var(--primary);
      }
    }

    /* Right Form Panel */
    .auth-form-panel {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-8);
      background: var(--bg-card);
    }

    .auth-form-container {
      width: 100%;
      max-width: 400px;
    }

    .form-header {
      margin-bottom: var(--space-6);
      text-align: center;

      h2 {
        font-size: 1.75rem;
        font-weight: 700;
        color: var(--text-dark);
        margin: 0 0 var(--space-2);
      }

      p {
        font-size: 1rem;
        color: var(--text-muted);
        margin: 0;
      }
    }

    .admin-badge {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
      background: var(--sidebar-bg);
      color: white;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
      margin-bottom: var(--space-4);

      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }

    /* Form Groups */
    .form-group {
      margin-bottom: var(--space-4);
    }

    .form-label {
      display: block;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-dark);
      margin-bottom: var(--space-2);
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 14px;
      color: var(--text-muted);
      font-size: 20px;
      width: 20px;
      height: 20px;
      pointer-events: none;
    }

    .form-control {
      width: 100%;
      height: 48px;
      padding: 0 14px 0 46px;
      font-size: 0.9375rem;
      font-family: inherit;
      color: var(--text-dark);
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      transition: all 0.2s ease;

      &::placeholder {
        color: var(--text-light);
      }

      &:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px var(--primary-light);
      }
    }

    .toggle-password {
      position: absolute;
      right: 8px;
      background: none;
      border: none;
      padding: 8px;
      cursor: pointer;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--radius-sm);

      &:hover {
        color: var(--text-dark);
        background: var(--bg-hover);
      }

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .error-text {
      display: block;
      font-size: 0.75rem;
      color: var(--danger);
      margin-top: var(--space-1);
    }

    /* Submit Button */
    .btn-submit {
      width: 100%;
      height: 48px;
      background: var(--sidebar-bg);
      color: white;
      border: none;
      border-radius: var(--radius-md);
      font-size: 1rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      transition: all 0.2s ease;

      &:hover:not(:disabled) {
        background: #1a1f36;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(12,20,39,0.35);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      mat-spinner {
        --mdc-circular-progress-active-indicator-color: white;
      }
    }

    /* Demo Box */
    .demo-box {
      margin-top: var(--space-6);
      padding: var(--space-4);
      background: var(--bg-input);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
    }

    .demo-title {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-dark);
      margin-bottom: var(--space-3);

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: var(--primary);
      }
    }

    .demo-item {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    /* Responsive */
    @media (max-width: 1024px) {
      .auth-branding {
        display: none;
      }

      .auth-form-panel {
        padding: var(--space-5);
      }
    }

    @media (max-width: 480px) {
      .auth-form-panel {
        padding: var(--space-4);
      }

      .form-header h2 {
        font-size: 1.5rem;
      }
    }
  `]
})
export class SuperAdminLoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  loading = false;
  hidePassword = true;

  onSubmit(): void {
    if (this.form.invalid) return;

    const { email, password } = this.form.value;
    this.loading = true;

    this.auth.loginSuperAdmin({ email, password }).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.snackBar.open('Bienvenido!', 'Cerrar', { duration: 3000 });
          this.router.navigate(['/spradmin/dashboard']);
        } else {
          this.snackBar.open(response.message || 'Error al iniciar sesion', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.loading = false;
        this.snackBar.open(err.error?.message || 'Error al iniciar sesion', 'Cerrar', { duration: 5000 });
      }
    });
  }
}
