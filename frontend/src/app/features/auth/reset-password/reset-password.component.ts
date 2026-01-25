import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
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
              <mat-icon>rocket_launch</mat-icon>
            </div>
            <span class="logo-text">SaaS Factory</span>
          </div>
          <h1>Crea una nueva contrasena</h1>
          <p>Elige una contrasena segura que no hayas usado antes para proteger tu cuenta.</p>
          <div class="features">
            <div class="feature">
              <mat-icon>check_circle</mat-icon>
              <span>Minimo 8 caracteres</span>
            </div>
            <div class="feature">
              <mat-icon>check_circle</mat-icon>
              <span>Mayusculas y minusculas</span>
            </div>
            <div class="feature">
              <mat-icon>check_circle</mat-icon>
              <span>Al menos un numero</span>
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
            <h2>Nueva Contrasena</h2>
            <p>Ingresa y confirma tu nueva contrasena</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label class="form-label">Tenant</label>
              <div class="input-wrapper">
                <mat-icon class="input-icon">business</mat-icon>
                <input type="text" class="form-control" formControlName="slug" placeholder="ej: demo">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Nueva Contrasena</label>
              <div class="input-wrapper">
                <mat-icon class="input-icon">lock</mat-icon>
                <input [type]="hidePassword ? 'password' : 'text'" class="form-control" formControlName="newPassword" placeholder="Minimo 8 caracteres">
                <button type="button" class="toggle-password" (click)="hidePassword = !hidePassword">
                  <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
              @if (form.get('newPassword')?.hasError('required') && form.get('newPassword')?.touched) {
                <span class="error-text">La contrasena es requerida</span>
              }
              @if (form.get('newPassword')?.hasError('minlength') && form.get('newPassword')?.touched) {
                <span class="error-text">Minimo 8 caracteres</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label">Confirmar Contrasena</label>
              <div class="input-wrapper">
                <mat-icon class="input-icon">lock</mat-icon>
                <input [type]="hideConfirm ? 'password' : 'text'" class="form-control" formControlName="confirmPassword" placeholder="Repite tu contrasena">
                <button type="button" class="toggle-password" (click)="hideConfirm = !hideConfirm">
                  <mat-icon>{{ hideConfirm ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
              @if (form.get('confirmPassword')?.hasError('required') && form.get('confirmPassword')?.touched) {
                <span class="error-text">Confirma tu contrasena</span>
              }
              @if (form.errors?.['passwordMismatch'] && form.get('confirmPassword')?.touched) {
                <span class="error-text">Las contrasenas no coinciden</span>
              }
            </div>

            <button type="submit" class="btn-submit" [disabled]="loading || form.invalid">
              @if (loading) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                Cambiar Contrasena
              }
            </button>
          </form>

          <div class="form-footer">
            <a [routerLink]="['/', slug, 'login']" class="back-link">
              <mat-icon>arrow_back</mat-icon>
              Volver al login
            </a>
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

    /* Left Branding Panel */
    .auth-branding {
      flex: 1;
      background: linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%);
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
        background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
        pointer-events: none;
      }

      &::after {
        content: '';
        position: absolute;
        bottom: -30%;
        left: -30%;
        width: 80%;
        height: 80%;
        background: radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%);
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
        color: rgba(255,255,255,0.5);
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
      background: rgba(255,255,255,0.2);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;

      mat-icon {
        color: white;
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
      color: rgba(255,255,255,0.85);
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
      color: rgba(255,255,255,0.9);
      font-size: 1rem;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        color: rgba(255,255,255,0.9);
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
      background: var(--primary);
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
      text-decoration: none;

      &:hover:not(:disabled) {
        background: var(--primary-hover);
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(var(--primary-rgb), 0.35);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      mat-spinner {
        --mdc-circular-progress-active-indicator-color: white;
      }
    }

    /* Form Footer */
    .form-footer {
      text-align: center;
      margin-top: var(--space-5);
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      color: var(--text-muted);
      font-size: 0.875rem;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s ease;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      &:hover {
        color: var(--primary);
      }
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
export class ResetPasswordComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  token = '';
  slug = '';
  loading = false;
  hidePassword = true;
  hideConfirm = true;

  form: FormGroup = this.fb.group({
    slug: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  }, { validators: this.passwordMatchValidator });

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    this.slug = this.route.snapshot.queryParamMap.get('slug') || this.route.snapshot.paramMap.get('slug') || '';
    if (this.slug) {
      this.form.patchValue({ slug: this.slug });
    }
    if (!this.token) {
      this.snackBar.open('Token inválido', 'Cerrar', { duration: 3000 });
      this.router.navigate(['/', this.slug, 'login']);
    }
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('newPassword')?.value;
    const confirm = form.get('confirmPassword')?.value;
    return password === confirm ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const { slug, newPassword } = this.form.value;
    this.loading = true;
    this.auth.resetPassword(slug, {
      token: this.token,
      newPassword: newPassword
    }).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.snackBar.open('Contraseña actualizada!', 'Cerrar', { duration: 3000 });
          this.router.navigate(['/', this.slug, 'login']);
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.loading = false;
        this.snackBar.open(err.error?.message || 'Error al cambiar contraseña', 'Cerrar', { duration: 5000 });
      }
    });
  }
}
