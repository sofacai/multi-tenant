import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProfileService } from '../../core/services';
import { Profile } from '../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="profile-page">
      <h1>Mi Perfil</h1>

      @if (loading) {
        <div class="loading"><mat-spinner></mat-spinner></div>
      } @else {
        <mat-tab-group>
          <mat-tab label="Información">
            <div class="tab-content">
              <mat-card>
                <mat-card-content>
                  <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
                    <mat-form-field appearance="outline" class="full-width">
                      <mat-label>Email</mat-label>
                      <input matInput [value]="profile?.email" disabled>
                    </mat-form-field>

                    <div class="row">
                      <mat-form-field appearance="outline">
                        <mat-label>Nombre</mat-label>
                        <input matInput formControlName="firstName">
                      </mat-form-field>

                      <mat-form-field appearance="outline">
                        <mat-label>Apellido</mat-label>
                        <input matInput formControlName="lastName">
                      </mat-form-field>
                    </div>

                    <button mat-raised-button color="primary" type="submit" [disabled]="savingProfile">
                      @if (savingProfile) {
                        <mat-spinner diameter="20"></mat-spinner>
                      } @else {
                        Guardar
                      }
                    </button>
                  </form>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>

          <mat-tab label="Cambiar Contraseña">
            <div class="tab-content">
              <mat-card>
                <mat-card-content>
                  <form [formGroup]="passwordForm" (ngSubmit)="changePassword()">
                    <mat-form-field appearance="outline" class="full-width">
                      <mat-label>Contraseña Actual</mat-label>
                      <input matInput type="password" formControlName="currentPassword">
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="full-width">
                      <mat-label>Nueva Contraseña</mat-label>
                      <input matInput type="password" formControlName="newPassword">
                      <mat-hint>Mínimo 8 caracteres</mat-hint>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="full-width">
                      <mat-label>Confirmar Nueva Contraseña</mat-label>
                      <input matInput type="password" formControlName="confirmPassword">
                    </mat-form-field>

                    <button mat-raised-button color="primary" type="submit" [disabled]="savingPassword || passwordForm.invalid">
                      @if (savingPassword) {
                        <mat-spinner diameter="20"></mat-spinner>
                      } @else {
                        Cambiar Contraseña
                      }
                    </button>
                  </form>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>
        </mat-tab-group>
      }
    </div>
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 50px; }
    .tab-content { padding: 24px 0; }
    .full-width { width: 100%; margin-bottom: 16px; }
    .row { display: flex; gap: 16px; }
    .row mat-form-field { flex: 1; }
    mat-card { max-width: 600px; }
  `]
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private profileService = inject(ProfileService);
  private snackBar = inject(MatSnackBar);

  profile: Profile | null = null;
  loading = true;
  savingProfile = false;
  savingPassword = false;

  profileForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required]
  });

  passwordForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.profile = response.data;
          this.profileForm.patchValue({
            firstName: response.data.firstName,
            lastName: response.data.lastName
          });
        }
      },
      error: () => this.loading = false
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.savingProfile = true;
    this.profileService.updateProfile(this.profileForm.value as any).subscribe({
      next: (response) => {
        this.savingProfile = false;
        if (response.success) {
          this.snackBar.open('Perfil actualizado', 'Cerrar', { duration: 3000 });
        }
      },
      error: () => this.savingProfile = false
    });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) return;
    if (this.passwordForm.value.newPassword !== this.passwordForm.value.confirmPassword) {
      this.snackBar.open('Las contraseñas no coinciden', 'Cerrar', { duration: 3000 });
      return;
    }
    this.savingPassword = true;
    this.profileService.changePassword({
      currentPassword: this.passwordForm.value.currentPassword!,
      newPassword: this.passwordForm.value.newPassword!
    }).subscribe({
      next: (response) => {
        this.savingPassword = false;
        if (response.success) {
          this.snackBar.open('Contraseña cambiada', 'Cerrar', { duration: 3000 });
          this.passwordForm.reset();
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.savingPassword = false;
        this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
      }
    });
  }
}
