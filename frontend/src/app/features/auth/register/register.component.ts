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
    <div class="register-container">
      <mat-card class="register-card">
        <mat-card-header>
          <mat-card-title>Activar Cuenta</mat-card-title>
          <mat-card-subtitle>Completa tu registro</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          @if (invalidToken) {
            <div class="error-state">
              <mat-icon>error_outline</mat-icon>
              <h3>Invitacion invalida</h3>
              <p>El enlace de invitacion no es valido o ha expirado.</p>
              <p>Por favor, contacta al administrador para solicitar una nueva invitacion.</p>
              <a mat-raised-button color="primary" routerLink="/login">Ir al Login</a>
            </div>
          } @else {
            <!-- Google Sign In Button -->
            <div id="google-btn" class="google-btn-container"></div>

            <div class="divider-container">
              <mat-divider></mat-divider>
              <span class="divider-text">o registrate con email</span>
              <mat-divider></mat-divider>
            </div>

            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="name-row">
                <mat-form-field appearance="outline">
                  <mat-label>Nombre</mat-label>
                  <input matInput formControlName="firstName" placeholder="Juan">
                  @if (form.get('firstName')?.hasError('required') && form.get('firstName')?.touched) {
                    <mat-error>El nombre es requerido</mat-error>
                  }
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Apellido</mat-label>
                  <input matInput formControlName="lastName" placeholder="Perez">
                  @if (form.get('lastName')?.hasError('required') && form.get('lastName')?.touched) {
                    <mat-error>El apellido es requerido</mat-error>
                  }
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Contrasena</mat-label>
                <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password">
                <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword">
                  <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
                <mat-hint>Minimo 8 caracteres, una mayuscula, una minuscula y un numero</mat-hint>
                @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
                  <mat-error>La contrasena es requerida</mat-error>
                }
                @if (form.get('password')?.hasError('minlength') && form.get('password')?.touched) {
                  <mat-error>Minimo 8 caracteres</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Confirmar Contrasena</mat-label>
                <input matInput [type]="hideConfirmPassword ? 'password' : 'text'" formControlName="confirmPassword">
                <button mat-icon-button matSuffix type="button" (click)="hideConfirmPassword = !hideConfirmPassword">
                  <mat-icon>{{ hideConfirmPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
                @if (form.get('confirmPassword')?.hasError('required') && form.get('confirmPassword')?.touched) {
                  <mat-error>Confirma tu contrasena</mat-error>
                }
              </mat-form-field>

              <button mat-raised-button color="primary" type="submit" class="full-width" [disabled]="loading || form.invalid">
                @if (loading) {
                  <mat-spinner diameter="20"></mat-spinner>
                } @else {
                  Activar mi cuenta
                }
              </button>
            </form>

            <div class="links">
              <a routerLink="/login">Ya tienes cuenta? Inicia sesion</a>
            </div>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .register-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .register-card {
      width: 100%;
      max-width: 450px;
      padding: 20px;
    }

    mat-card-header {
      justify-content: center;
      margin-bottom: 20px;
    }

    .google-btn-container {
      display: flex;
      justify-content: center;
      margin-bottom: 16px;
    }

    .divider-container {
      display: flex;
      align-items: center;
      margin: 20px 0;
    }

    .divider-container mat-divider {
      flex: 1;
    }

    .divider-text {
      padding: 0 16px;
      color: #666;
      font-size: 14px;
    }

    .name-row {
      display: flex;
      gap: 16px;
    }

    .name-row mat-form-field {
      flex: 1;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    button[type="submit"] {
      height: 48px;
      font-size: 16px;
      margin-top: 8px;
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

    .error-state {
      text-align: center;
      padding: 20px;
    }

    .error-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #f44336;
      margin-bottom: 16px;
    }

    .error-state h3 {
      margin: 0 0 8px;
      color: #333;
    }

    .error-state p {
      color: #666;
      margin: 8px 0;
    }

    .error-state a {
      margin-top: 16px;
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
