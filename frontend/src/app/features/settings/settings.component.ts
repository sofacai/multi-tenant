import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SettingsService } from '../../core/services';
import { TenantDetail } from '../../core/models';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatProgressSpinnerModule, MatSnackBarModule
  ],
  template: `
    <div class="settings-page">
      <h1>Configuración</h1>

      @if (loading) {
        <div class="loading"><mat-spinner></mat-spinner></div>
      } @else {
        <mat-card>
          <mat-card-header>
            <mat-card-title>Información del Tenant</mat-card-title>
            <mat-card-subtitle>Plan: {{ settings?.plan?.name }} | Estado: {{ settings?.status }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="save()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Nombre</mat-label>
                <input matInput formControlName="name">
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Email de contacto</mat-label>
                <input matInput formControlName="email" type="email">
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Telefono</mat-label>
                <input matInput formControlName="phone">
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Direccion</mat-label>
                <input matInput formControlName="address">
              </mat-form-field>

              <div class="row">
                <mat-form-field appearance="outline">
                  <mat-label>Color Primario</mat-label>
                  <input matInput formControlName="primaryColor" placeholder="#667eea">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Color Secundario</mat-label>
                  <input matInput formControlName="secondaryColor" placeholder="#764ba2">
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>URL del Logo</mat-label>
                <input matInput formControlName="logoUrl">
              </mat-form-field>

              <button mat-raised-button color="primary" type="submit" [disabled]="saving">
                @if (saving) { <mat-spinner diameter="20"></mat-spinner> } @else { Guardar }
              </button>
            </form>
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 50px; }
    .full-width { width: 100%; margin-bottom: 16px; }
    .row { display: flex; gap: 16px; }
    .row mat-form-field { flex: 1; }
    mat-card { max-width: 700px; }
  `]
})
export class SettingsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private settingsService = inject(SettingsService);
  private snackBar = inject(MatSnackBar);

  settings: TenantDetail | null = null;
  loading = true;
  saving = false;

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: [''],
    phone: [''],
    address: [''],
    primaryColor: [''],
    secondaryColor: [''],
    logoUrl: ['']
  });

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    this.settingsService.getSettings().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.settings = response.data;
          this.form.patchValue({
            name: response.data.name,
            email: response.data.email,
            phone: response.data.phone,
            address: response.data.address,
            primaryColor: response.data.primaryColor,
            secondaryColor: response.data.secondaryColor,
            logoUrl: response.data.logoUrl
          });
        }
      },
      error: () => this.loading = false
    });
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    this.settingsService.updateSettings(this.form.value).subscribe({
      next: (response) => {
        this.saving = false;
        if (response.success) {
          this.snackBar.open('Configuración guardada', 'Cerrar', { duration: 3000 });
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.saving = false;
        this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
      }
    });
  }
}
