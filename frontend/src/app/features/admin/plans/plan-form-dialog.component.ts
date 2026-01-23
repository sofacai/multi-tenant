import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PlanService } from '../../../core/services';
import { Plan, PlanSummary } from '../../../core/models';

interface DialogData {
  plan?: PlanSummary;
}

@Component({
  selector: 'app-plan-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Editar' : 'Nuevo' }} Plan</h2>

    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nombre</mat-label>
          <input matInput formControlName="name" placeholder="Plan Pro">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descripción</mat-label>
          <textarea matInput formControlName="description" rows="2"></textarea>
        </mat-form-field>

        <div class="row">
          <mat-form-field appearance="outline">
            <mat-label>Precio</mat-label>
            <input matInput type="number" formControlName="price">
            <span matTextPrefix>$&nbsp;</span>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Moneda</mat-label>
            <mat-select formControlName="currency">
              <mat-option value="USD">USD</mat-option>
              <mat-option value="ARS">ARS</mat-option>
              <mat-option value="EUR">EUR</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Período</mat-label>
            <mat-select formControlName="billingPeriod">
              <mat-option value="monthly">Mensual</mat-option>
              <mat-option value="yearly">Anual</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="row">
          <mat-form-field appearance="outline">
            <mat-label>Max Usuarios</mat-label>
            <input matInput type="number" formControlName="maxUsers">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Max Clientes</mat-label>
            <input matInput type="number" formControlName="maxClients">
            <mat-hint>Opcional</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Orden</mat-label>
            <input matInput type="number" formControlName="sortOrder">
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Features (JSON)</mat-label>
          <textarea matInput formControlName="features" rows="3" placeholder='["Feature 1", "Feature 2"]'></textarea>
        </mat-form-field>

        @if (isEdit) {
          <mat-checkbox formControlName="isActive">Plan activo</mat-checkbox>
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
      margin-bottom: 16px;
    }

    .row mat-form-field {
      flex: 1;
    }
  `]
})
export class PlanFormDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private planService = inject(PlanService);
  private dialogRef = inject(MatDialogRef<PlanFormDialogComponent>);
  private snackBar = inject(MatSnackBar);
  data = inject<DialogData>(MAT_DIALOG_DATA, { optional: true });

  isEdit = !!this.data?.plan;
  loading = false;
  fullPlan: Plan | null = null;

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    currency: ['USD', Validators.required],
    billingPeriod: ['monthly', Validators.required],
    maxUsers: [5, [Validators.required, Validators.min(1)]],
    maxClients: [null],
    features: [''],
    sortOrder: [0],
    isActive: [true]
  });

  ngOnInit(): void {
    if (this.isEdit && this.data?.plan) {
      this.loadFullPlan(this.data.plan.id);
    }
  }

  loadFullPlan(id: string): void {
    this.planService.getPlan(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.fullPlan = response.data;
          this.form.patchValue({
            name: response.data.name,
            description: response.data.description,
            price: response.data.price,
            currency: response.data.currency,
            billingPeriod: response.data.billingPeriod,
            maxUsers: response.data.maxUsers,
            maxClients: response.data.maxClients,
            features: response.data.features,
            sortOrder: response.data.sortOrder,
            isActive: response.data.isActive
          });
        }
      }
    });
  }

  save(): void {
    if (this.form.invalid) return;

    this.loading = true;

    if (this.isEdit && this.data?.plan) {
      this.planService.updatePlan(this.data.plan.id, this.form.value)
        .subscribe({
          next: (response) => {
            this.loading = false;
            if (response.success) {
              this.snackBar.open('Plan actualizado', 'Cerrar', { duration: 3000 });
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
      this.planService.createPlan(this.form.value)
        .subscribe({
          next: (response) => {
            this.loading = false;
            if (response.success) {
              this.snackBar.open('Plan creado', 'Cerrar', { duration: 3000 });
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
