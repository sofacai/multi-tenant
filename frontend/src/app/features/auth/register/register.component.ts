import { Component, OnInit, AfterViewInit, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/services';
import { environment } from '../../../../environments/environment';

declare const google: any;

@Component({
  selector: 'app-register',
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
    MatSnackBarModule,
    MatDividerModule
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
          <h1>Completa tu registro</h1>
          <p>Solo un paso mas para comenzar a gestionar tu negocio de manera eficiente.</p>
          <div class="features">
            <div class="feature">
              <mat-icon>check_circle</mat-icon>
              <span>Acceso inmediato</span>
            </div>
            <div class="feature">
              <mat-icon>check_circle</mat-icon>
              <span>Configuracion rapida</span>
            </div>
            <div class="feature">
              <mat-icon>check_circle</mat-icon>
              <span>Soporte dedicado</span>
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
          @if (invalidToken) {
            <div class="error-state">
              <div class="error-icon">
                <mat-icon>error_outline</mat-icon>
              </div>
              <h2>Invitacion invalida</h2>
              <p>El enlace de invitacion no es valido o ha expirado.</p>
              <p>Por favor, contacta al administrador para solicitar una nueva invitacion.</p>
              <a routerLink="/login" class="btn-submit">Ir al Login</a>
            </div>
          } @else {
            <div class="form-header">
              <h2>Activar Cuenta</h2>
              <p>Completa tus datos para activar tu cuenta</p>
            </div>

            <div id="google-btn" class="google-btn-container"></div>

            <div class="divider">
              <span>o registrate con email</span>
            </div>

            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Nombre</label>
                  <div class="input-wrapper">
                    <mat-icon class="input-icon">person</mat-icon>
                    <input type="text" class="form-control" formControlName="firstName" placeholder="Juan">
                  </div>
                  @if (form.get('firstName')?.hasError('required') && form.get('firstName')?.touched) {
                    <span class="error-text">El nombre es requerido</span>
                  }
                </div>

                <div class="form-group">
                  <label class="form-label">Apellido</label>
                  <div class="input-wrapper">
                    <mat-icon class="input-icon">person</mat-icon>
                    <input type="text" class="form-control" formControlName="lastName" placeholder="Perez">
                  </div>
                  @if (form.get('lastName')?.hasError('required') && form.get('lastName')?.touched) {
                    <span class="error-text">El apellido es requerido</span>
                  }
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Contrasena</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">lock</mat-icon>
                  <input [type]="hidePassword ? 'password' : 'text'" class="form-control" formControlName="password" placeholder="Minimo 8 caracteres">
                  <button type="button" class="toggle-password" (click)="hidePassword = !hidePassword">
                    <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                </div>
                <span class="hint-text">Minimo 8 caracteres, una mayuscula, una minuscula y un numero</span>
                @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
                  <span class="error-text">La contrasena es requerida</span>
                }
                @if (form.get('password')?.hasError('minlength') && form.get('password')?.touched) {
                  <span class="error-text">Minimo 8 caracteres</span>
                }
              </div>

              <div class="form-group">
                <label class="form-label">Confirmar Contrasena</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">lock</mat-icon>
                  <input [type]="hideConfirmPassword ? 'password' : 'text'" class="form-control" formControlName="confirmPassword" placeholder="Repite tu contrasena">
                  <button type="button" class="toggle-password" (click)="hideConfirmPassword = !hideConfirmPassword">
                    <mat-icon>{{ hideConfirmPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                </div>
                @if (form.get('confirmPassword')?.hasError('required') && form.get('confirmPassword')?.touched) {
                  <span class="error-text">Confirma tu contrasena</span>
                }
              </div>

              <button type="submit" class="btn-submit" [disabled]="loading || form.invalid">
                @if (loading) {
                  <mat-spinner diameter="20"></mat-spinner>
                } @else {
                  Activar mi cuenta
                }
              </button>
            </form>

            <div class="form-footer">
              <span>Ya tienes cuenta?</span>
              <a routerLink="/login">Inicia sesion</a>
            </div>
          }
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
      max-width: 440px;
    }

    .form-header {
      margin-bottom: var(--space-5);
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

    /* Google Button */
    .google-btn-container {
      display: flex;
      justify-content: center;
      margin-bottom: var(--space-4);
    }

    /* Divider */
    .divider {
      display: flex;
      align-items: center;
      margin: var(--space-4) 0;

      &::before, &::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--border-color);
      }

      span {
        padding: 0 var(--space-4);
        font-size: 0.8125rem;
        color: var(--text-muted);
      }
    }

    /* Form Row */
    .form-row {
      display: flex;
      gap: var(--space-4);
    }

    .form-row .form-group {
      flex: 1;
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

    .hint-text {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: var(--space-1);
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
      font-size: 0.875rem;
      color: var(--text-muted);

      a {
        color: var(--primary);
        font-weight: 500;
        text-decoration: none;
        margin-left: var(--space-1);

        &:hover {
          text-decoration: underline;
        }
      }
    }

    /* Error State */
    .error-state {
      text-align: center;
      padding: var(--space-6) var(--space-4);
    }

    .error-icon {
      width: 80px;
      height: 80px;
      background: var(--danger-light);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto var(--space-5);

      mat-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
        color: var(--danger);
      }
    }

    .error-state h2 {
      font-size: 1.5rem;
      color: var(--text-dark);
      margin: 0 0 var(--space-3);
    }

    .error-state p {
      color: var(--text-muted);
      margin: 0 0 var(--space-2);
      font-size: 0.9375rem;
    }

    .error-state .btn-submit {
      margin-top: var(--space-5);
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

    @media (max-width: 600px) {
      .form-row {
        flex-direction: column;
        gap: 0;
      }

      .auth-form-panel {
        padding: var(--space-4);
      }

      .form-header h2 {
        font-size: 1.5rem;
      }
    }
  `]
})
export class RegisterComponent implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);
  private ngZone = inject(NgZone);

  form: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  });

  loading = false;
  hidePassword = true;
  hideConfirmPassword = true;
  invalidToken = false;

  private slug = '';
  private token = '';

  ngOnInit(): void {
    this.slug = this.route.snapshot.paramMap.get('slug') || '';
    this.token = this.route.snapshot.paramMap.get('token') || '';

    if (!this.slug || !this.token) {
      this.invalidToken = true;
    }
  }

  ngAfterViewInit(): void {
    if (this.invalidToken) return;
    this.loadGoogleScript();
  }

  private loadGoogleScript(): void {
    if (typeof google !== 'undefined' && google.accounts) {
      this.initializeGoogleButton();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => this.initializeGoogleButton();
    document.head.appendChild(script);
  }

  private initializeGoogleButton(): void {
    if (!environment.googleClientId) {
      console.warn('Google Client ID not configured');
      return;
    }

    google.accounts.id.initialize({
      client_id: environment.googleClientId,
      callback: (response: any) => this.handleGoogleResponse(response)
    });

    google.accounts.id.renderButton(
      document.getElementById('google-btn'),
      {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        width: 400
      }
    );
  }

  private handleGoogleResponse(response: any): void {
    this.ngZone.run(() => {
      this.loading = true;
      this.auth.googleLogin(this.slug, response.credential, this.token).subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success) {
            this.snackBar.open('Cuenta activada con Google!', 'Cerrar', { duration: 3000 });
            this.router.navigate(['/', this.slug, 'dashboard']);
          } else {
            this.snackBar.open(res.message || 'Error al activar con Google', 'Cerrar', { duration: 5000 });
          }
        },
        error: (err) => {
          this.loading = false;
          const message = err.error?.message || 'Error al activar con Google';
          this.snackBar.open(message, 'Cerrar', { duration: 5000 });
        }
      });
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const { firstName, lastName, password, confirmPassword } = this.form.value;

    if (password !== confirmPassword) {
      this.snackBar.open('Las contrasenas no coinciden', 'Cerrar', { duration: 3000 });
      return;
    }

    this.loading = true;

    this.auth.register(this.slug, this.token, { firstName, lastName, password, confirmPassword }).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.snackBar.open('Cuenta activada exitosamente!', 'Cerrar', { duration: 3000 });
          this.router.navigate(['/', this.slug, 'dashboard']);
        } else {
          if (response.message?.includes('expirado') || response.message?.includes('invalida')) {
            this.invalidToken = true;
          }
          this.snackBar.open(response.message || 'Error al activar cuenta', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.loading = false;
        const message = err.error?.message || 'Error al activar cuenta';
        if (message.includes('expirado') || message.includes('invalida') || message.includes('no valida')) {
          this.invalidToken = true;
        }
        this.snackBar.open(message, 'Cerrar', { duration: 5000 });
      }
    });
  }
}
