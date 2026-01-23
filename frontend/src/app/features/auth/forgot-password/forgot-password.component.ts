import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services';

@Component({
  selector: 'app-forgot-password',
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
    <div class="forgot-container">
      <mat-card class="forgot-card">
        <mat-card-header>
          <mat-card-title>Recuperar Contraseña</mat-card-title>
          <mat-card-subtitle>Ingresa tu tenant y email para recuperar tu contraseña</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          @if (!emailSent) {
            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Tenant (slug)</mat-label>
                <input matInput formControlName="slug" placeholder="demo">
                <mat-icon matSuffix>business</mat-icon>
                @if (form.get('slug')?.hasError('required') && form.get('slug')?.touched) {
                  <mat-error>El tenant es requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Email</mat-label>
                <input matInput type="email" formControlName="email" placeholder="tu@email.com">
                <mat-icon matSuffix>email</mat-icon>
                @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
                  <mat-error>El email es requerido</mat-error>
                }
                @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                  <mat-error>Email inválido</mat-error>
                }
              </mat-form-field>

              <button mat-raised-button color="primary" type="submit" class="full-width" [disabled]="loading || form.invalid">
                @if (loading) {
                  <mat-spinner diameter="20"></mat-spinner>
                } @else {
                  Enviar instrucciones
                }
              </button>
            </form>
          } @else {
            <div class="success-message">
              <mat-icon color="primary">check_circle</mat-icon>
              <p>Si el email existe, recibirás instrucciones para resetear tu contraseña.</p>
            </div>
          }

          <div class="links">
            <a routerLink="/login">Volver al login</a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .forgot-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .forgot-card {
      width: 100%;
      max-width: 400px;
      padding: 20px;
    }

    mat-card-header {
      justify-content: center;
      margin-bottom: 20px;
      text-align: center;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .links {
      text-align: center;
      margin-top: 16px;
    }

    .links a {
      color: #667eea;
      text-decoration: none;
    }

    .success-message {
      text-align: center;
      padding: 20px;
    }

    .success-message mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }
  `]
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  form: FormGroup = this.fb.group({
    slug: ['demo', Validators.required],
    email: ['', [Validators.required, Validators.email]]
  });

  loading = false;
  emailSent = false;

  onSubmit(): void {
    if (this.form.invalid) return;

    const { slug, email } = this.form.value;
    this.loading = true;
    this.auth.forgotPassword(slug, { email }).subscribe({
      next: () => {
        this.loading = false;
        this.emailSent = true;
      },
      error: () => {
        this.loading = false;
        this.emailSent = true; // Show success anyway for security
      }
    });
  }
}
