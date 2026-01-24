import { Component, OnInit, AfterViewInit, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/services';
import { UserRole } from '../../../core/models';
import { environment } from '../../../../environments/environment';

declare const google: any;

@Component({
  selector: 'app-login',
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
    MatCheckboxModule,
    MatDividerModule
  ],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>Iniciar Sesion</mat-card-title>
          <mat-card-subtitle>SaaS Factory</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-checkbox formControlName="isSuperAdmin" class="super-admin-check" (change)="onSuperAdminChange()">
              Soy SuperAdmin
            </mat-checkbox>

            @if (!form.get('isSuperAdmin')?.value) {
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Tenant (slug)</mat-label>
                <input matInput formControlName="slug" placeholder="demo">
                <mat-icon matSuffix>business</mat-icon>
                @if (form.get('slug')?.hasError('required') && form.get('slug')?.touched) {
                  <mat-error>El tenant es requerido</mat-error>
                }
              </mat-form-field>

              <!-- Google Sign In Button (only for tenant users) -->
              <div id="google-btn" class="google-btn-container"></div>

              <div class="divider-container">
                <mat-divider></mat-divider>
                <span class="divider-text">o ingresa con email</span>
                <mat-divider></mat-divider>
              </div>
            }

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email" placeholder="tu@email.com">
              <mat-icon matSuffix>email</mat-icon>
              @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
                <mat-error>El email es requerido</mat-error>
              }
              @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                <mat-error>Email invalido</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Contrasena</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password">
              <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword">
                <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
                <mat-error>La contrasena es requerida</mat-error>
              }
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit" class="full-width" [disabled]="loading || form.invalid">
              @if (loading) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                Ingresar
              }
            </button>
          </form>

          <div class="links">
            <a routerLink="/forgot-password">Olvidaste tu contrasena?</a>
          </div>

          <div class="demo-credentials">
            <p><strong>Credenciales de prueba:</strong></p>
            <p>SuperAdmin: superadmin&#64;saasfactory.com / SuperAdmin123!</p>
            <p>Admin Tenant: admin&#64;demo.com / Admin123! (slug: demo)</p>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .login-card {
      width: 100%;
      max-width: 400px;
      padding: 20px;
    }

    mat-card-header {
      justify-content: center;
      margin-bottom: 20px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .super-admin-check {
      display: block;
      margin-bottom: 16px;
    }

    .google-btn-container {
      display: flex;
      justify-content: center;
      margin-bottom: 16px;
    }

    .divider-container {
      display: flex;
      align-items: center;
      margin: 16px 0;
    }

    .divider-container mat-divider {
      flex: 1;
    }

    .divider-text {
      padding: 0 16px;
      color: #666;
      font-size: 14px;
    }

    button[type="submit"] {
      height: 48px;
      font-size: 16px;
    }

    .links {
      text-align: center;
      margin-top: 16px;
    }

    .links a {
      color: #667eea;
      text-decoration: none;
    }

    mat-spinner {
      display: inline-block;
    }

    .demo-credentials {
      margin-top: 20px;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
      font-size: 12px;
    }

    .demo-credentials p {
      margin: 4px 0;
    }
  `]
})
export class LoginComponent implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private ngZone = inject(NgZone);

  form: FormGroup = this.fb.group({
    isSuperAdmin: [false],
    slug: ['demo'],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  loading = false;
  hidePassword = true;
  private googleInitialized = false;

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.loadGoogleScript();
  }

  onSuperAdminChange(): void {
    // Re-render Google button when switching modes
    setTimeout(() => {
      if (!this.form.get('isSuperAdmin')?.value && this.googleInitialized) {
        this.renderGoogleButton();
      }
    }, 100);
  }

  private loadGoogleScript(): void {
    if (typeof google !== 'undefined' && google.accounts) {
      this.initializeGoogle();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => this.initializeGoogle();
    document.head.appendChild(script);
  }

  private initializeGoogle(): void {
    if (!environment.googleClientId) {
      console.warn('Google Client ID not configured');
      return;
    }

    google.accounts.id.initialize({
      client_id: environment.googleClientId,
      callback: (response: any) => this.handleGoogleResponse(response)
    });

    this.googleInitialized = true;
    this.renderGoogleButton();
  }

  private renderGoogleButton(): void {
    const btnContainer = document.getElementById('google-btn');
    if (btnContainer && !this.form.get('isSuperAdmin')?.value) {
      btnContainer.innerHTML = ''; // Clear previous button
      google.accounts.id.renderButton(
        btnContainer,
        {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          width: 350
        }
      );
    }
  }

  private handleGoogleResponse(response: any): void {
    this.ngZone.run(() => {
      const slug = this.form.get('slug')?.value;
      if (!slug) {
        this.snackBar.open('Ingresa el tenant (slug) antes de usar Google', 'Cerrar', { duration: 3000 });
        return;
      }

      this.loading = true;
      this.auth.googleLogin(slug, response.credential).subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success) {
            this.snackBar.open('Bienvenido!', 'Cerrar', { duration: 3000 });
            this.router.navigate(['/dashboard']);
          } else {
            this.snackBar.open(res.message || 'Error al iniciar con Google', 'Cerrar', { duration: 5000 });
          }
        },
        error: (err) => {
          this.loading = false;
          const message = err.error?.message || 'Error al iniciar con Google';
          this.snackBar.open(message, 'Cerrar', { duration: 5000 });
        }
      });
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const { isSuperAdmin, slug, email, password } = this.form.value;

    // Validate slug if not super admin
    if (!isSuperAdmin && !slug) {
      this.snackBar.open('El tenant (slug) es requerido', 'Cerrar', { duration: 3000 });
      return;
    }

    this.loading = true;

    const loginObservable = isSuperAdmin
      ? this.auth.loginSuperAdmin({ email, password })
      : this.auth.login({ email, password }, slug);

    loginObservable.subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.snackBar.open('Bienvenido!', 'Cerrar', { duration: 3000 });
          // Redirect based on role
          if (response.data?.user.role === UserRole.SuperAdmin) {
            this.router.navigate(['/admin/dashboard']);
          } else {
            this.router.navigate(['/dashboard']);
          }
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
