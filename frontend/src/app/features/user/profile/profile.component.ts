import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ProfileService } from '../../../core/services';
import { Profile } from '../../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <h1>Mi Perfil</h1>
          <p class="page-subtitle">Administra tu informacion personal</p>
        </div>
      </div>

      @if (loading) {
        <div class="loading-state">
          <div class="spinner spinner-lg"></div>
        </div>
      } @else {
        <!-- Tabs -->
        <div class="tabs">
          <button class="tab" [class.active]="activeTab === 'info'" (click)="activeTab = 'info'">
            <mat-icon>person</mat-icon>
            Informacion
          </button>
          <button class="tab" [class.active]="activeTab === 'password'" (click)="activeTab = 'password'">
            <mat-icon>lock</mat-icon>
            Cambiar Contrasena
          </button>
        </div>

        <!-- Info Tab -->
        @if (activeTab === 'info') {
          <div class="detail-section" style="max-width: 600px;">
            <div class="detail-section-header">
              <h3>Informacion Personal</h3>
            </div>
            <div class="detail-section-content">
              <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
                <div class="form-group">
                  <label class="form-label">Email</label>
                  <input type="email" class="form-input" [value]="profile?.email" disabled>
                  <span class="form-hint">El email no se puede cambiar</span>
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">Nombre</label>
                    <input type="text" class="form-input" formControlName="firstName">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Apellido</label>
                    <input type="text" class="form-input" formControlName="lastName">
                  </div>
                </div>

                <div style="margin-top: var(--space-5);">
                  <button type="submit" class="btn btn-primary" [disabled]="savingProfile">
                    @if (savingProfile) {
                      <div class="spinner spinner-sm"></div>
                      Guardando...
                    } @else {
                      <mat-icon>save</mat-icon>
                      Guardar
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- Password Tab -->
        @if (activeTab === 'password') {
          <div class="detail-section" style="max-width: 600px;">
            <div class="detail-section-header">
              <h3>Cambiar Contrasena</h3>
              <p>Ingresa tu contrasena actual y la nueva contrasena</p>
            </div>
            <div class="detail-section-content">
              <form [formGroup]="passwordForm" (ngSubmit)="changePassword()">
                <div class="form-group">
                  <label class="form-label">Contrasena Actual</label>
                  <input type="password" class="form-input" formControlName="currentPassword">
                </div>

                <div class="form-group">
                  <label class="form-label">Nueva Contrasena</label>
                  <input type="password" class="form-input" formControlName="newPassword">
                  <span class="form-hint">Minimo 8 caracteres</span>
                </div>

                <div class="form-group">
                  <label class="form-label">Confirmar Nueva Contrasena</label>
                  <input type="password" class="form-input" formControlName="confirmPassword">
                </div>

                <div style="margin-top: var(--space-5);">
                  <button type="submit" class="btn btn-primary" [disabled]="savingPassword || passwordForm.invalid">
                    @if (savingPassword) {
                      <div class="spinner spinner-sm"></div>
                      Cambiando...
                    } @else {
                      <mat-icon>key</mat-icon>
                      Cambiar Contrasena
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        }
      }
    </div>

    @if (toastMessage) {
      <div class="toast" [class.toast-error]="toastError">{{ toastMessage }}</div>
    }
  `,
  styles: [`
    .tabs {
      display: flex;
      gap: var(--space-2);
      margin-bottom: var(--space-5);
      border-bottom: 1px solid var(--border-light);
      padding-bottom: var(--space-3);
    }

    .tab {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-4);
      font-size: 0.875rem;
      font-weight: 500;
      border: none;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      border-radius: var(--radius-md);
      transition: all 0.15s ease;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      &:hover {
        color: var(--text-dark);
        background: var(--bg-hover);
      }

      &.active {
        color: var(--primary);
        background: var(--primary-light);
      }
    }

    .toast {
      position: fixed;
      bottom: var(--space-5);
      right: var(--space-5);
      background: #14142b;
      color: white;
      padding: var(--space-3) var(--space-5);
      border-radius: var(--radius-md);
      font-size: 0.875rem;
      box-shadow: var(--shadow-lg);
      z-index: 1000;
      animation: fadeIn 0.2s ease;

      &.toast-error {
        background: var(--danger);
      }
    }
  `]
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private profileService = inject(ProfileService);

  profile: Profile | null = null;
  loading = true;
  savingProfile = false;
  savingPassword = false;
  activeTab = 'info';
  toastMessage = '';
  toastError = false;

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
          this.showToast('Perfil actualizado');
        }
      },
      error: () => this.savingProfile = false
    });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) return;
    if (this.passwordForm.value.newPassword !== this.passwordForm.value.confirmPassword) {
      this.showToast('Las contrasenas no coinciden', true);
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
          this.showToast('Contrasena cambiada');
          this.passwordForm.reset();
        } else {
          this.showToast(response.message || 'Error', true);
        }
      },
      error: (err) => {
        this.savingPassword = false;
        this.showToast(err.error?.message || 'Error', true);
      }
    });
  }

  showToast(message: string, error = false): void {
    this.toastMessage = message;
    this.toastError = error;
    setTimeout(() => this.toastMessage = '', 3000);
  }
}
