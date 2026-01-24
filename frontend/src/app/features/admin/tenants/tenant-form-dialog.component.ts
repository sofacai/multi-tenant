import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TenantService } from '../../../core/services';
import { Tenant, PlanSummary } from '../../../core/models';

interface DialogData {
  tenant?: Tenant;
  plans: PlanSummary[];
}

@Component({
  selector: 'app-tenant-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatCheckboxModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Editar' : 'Nuevo' }} Tenant</h2>

    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nombre</mat-label>
          <input matInput formControlName="name" placeholder="Mi Empresa">
        </mat-form-field>

        @if (!isEdit) {
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Slug</mat-label>
            <input matInput formControlName="slug" placeholder="mi-empresa">
            <mat-hint>URL: app.saasfactory.com/<strong>{{ form.value.slug || 'slug' }}</strong></mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Plan</mat-label>
            <mat-select formControlName="planId">
              @for (plan of data.plans; track plan.id) {
                <mat-option [value]="plan.id">{{ plan.name }} - \${{ plan.price }}/{{ plan.billingPeriod }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <div class="trial-option">
            <mat-checkbox formControlName="isTrialMonth" color="primary">
              Mes de prueba gratuito
            </mat-checkbox>
            <small>El primer mes será facturado con $0</small>
          </div>

          <h3>Administrador</h3>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Email del Admin</mat-label>
            <input matInput formControlName="adminEmail" placeholder="admin@empresa.com">
          </mat-form-field>

          <div class="row">
            <mat-form-field appearance="outline">
              <mat-label>Nombre</mat-label>
              <input matInput formControlName="adminFirstName">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Apellido</mat-label>
              <input matInput formControlName="adminLastName">
            </mat-form-field>
          </div>
        } @else {
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Email de contacto</mat-label>
            <input matInput formControlName="email" placeholder="contacto@empresa.com">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Telefono</mat-label>
            <input matInput formControlName="phone" placeholder="+54 11 1234-5678">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Direccion</mat-label>
            <input matInput formControlName="address">
          </mat-form-field>
        }
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="loading || form.invalid">
        @if (loading) {
          <mat-spinner diameter="20"></mat-spinner>
        } @else {
          {{ isEdit ? 'Guardar' : 'Crear' }}
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .row {
      display: flex;
      gap: 16px;
    }

    .row mat-form-field {
      flex: 1;
    }

    h3 {
      margin: 16px 0 8px;
      color: #666;
    }

    .trial-option {
      margin-bottom: 16px;
      padding: 12px;
      background: #e3f2fd;
      border-radius: 8px;
    }

    .trial-option small {
      display: block;
      margin-top: 4px;
      margin-left: 32px;
      color: #1565c0;
      font-size: 12px;
    }
  `]
})
export class TenantFormDialogComponent {
  private fb = inject(FormBuilder);
  private tenantService = inject(TenantService);
  private dialogRef = inject(MatDialogRef<TenantFormDialogComponent>);
  private snackBar = inject(MatSnackBar);
  data = inject<DialogData>(MAT_DIALOG_DATA);

  isEdit = !!this.data.tenant;
  loading = false;

  form: FormGroup = this.isEdit
    ? this.fb.group({
        name: [this.data.tenant?.name, Validators.required],
        email: [''],
        phone: [''],
        address: ['']
      })
    : this.fb.group({
        name: ['', Validators.required],
        slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
        planId: ['', Validators.required],
        isTrialMonth: [false],
        adminEmail: ['', [Validators.required, Validators.email]],
        adminFirstName: ['', Validators.required],
        adminLastName: ['', Validators.required]
      });

  save(): void {
    if (this.form.invalid) return;

    this.loading = true;

    if (this.isEdit) {
      this.tenantService.updateTenant(this.data.tenant!.id, this.form.value)
        .subscribe({
          next: (response) => {
            this.loading = false;
            if (response.success) {
              this.snackBar.open('Tenant actualizado', 'Cerrar', { duration: 3000 });
              this.dialogRef.close(true);
            } else {
              this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
            }
          },
          error: (err) => {
            this.loading = false;
            this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
          }
        });
    } else {
      this.tenantService.createTenant(this.form.value)
        .subscribe({
          next: (response) => {
            this.loading = false;
            if (response.success) {
              this.snackBar.open('Tenant creado! Se envió invitación al admin.', 'Cerrar', { duration: 5000 });
              this.dialogRef.close(true);
            } else {
              this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
            }
          },
          error: (err) => {
            this.loading = false;
            this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
          }
        });
    }
  }
}
