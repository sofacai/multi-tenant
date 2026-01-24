import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { SettingsService } from '../../core/services';
import { InvoiceService } from '../../core/services/invoice.service';
import { TenantDetail, TenantInvoice, InvoiceStatus } from '../../core/models';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatTableModule
  ],
  template: `
    <div class="settings-page">
      <h1>Mi Negocio</h1>

      @if (loading) {
        <div class="loading"><mat-spinner></mat-spinner></div>
      } @else {
        <div class="settings-grid">
          <!-- Información del Negocio -->
          <mat-card>
            <mat-card-header>
              <mat-card-title>Información del Negocio</mat-card-title>
              <mat-card-subtitle>Datos de contacto y ubicación</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <form [formGroup]="form">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Nombre del Negocio</mat-label>
                  <input matInput formControlName="name">
                  <mat-icon matSuffix>store</mat-icon>
                  <mat-hint>Este nombre aparece en el sidebar</mat-hint>
                </mat-form-field>

                <div class="form-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Email de contacto</mat-label>
                    <input matInput formControlName="email" type="email">
                    <mat-icon matSuffix>email</mat-icon>
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Telefono</mat-label>
                    <input matInput formControlName="phone">
                    <mat-icon matSuffix>phone</mat-icon>
                  </mat-form-field>
                </div>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Direccion</mat-label>
                  <input matInput formControlName="address">
                  <mat-icon matSuffix>location_on</mat-icon>
                </mat-form-field>

                <div class="actions">
                  <button mat-raised-button color="primary" (click)="save()" [disabled]="saving || form.invalid">
                    @if (saving) {
                      <mat-spinner diameter="20"></mat-spinner>
                    } @else {
                      <mat-icon>save</mat-icon>
                      Guardar
                    }
                  </button>
                </div>
              </form>
            </mat-card-content>
          </mat-card>

          <!-- Plan y Suscripción -->
          <mat-card>
            <mat-card-header>
              <mat-card-title>Plan Actual</mat-card-title>
              <mat-card-subtitle>{{ settings?.plan?.name }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <div class="plan-info">
                <div class="plan-detail">
                  <mat-icon>people</mat-icon>
                  <span>Hasta {{ settings?.plan?.maxUsers }} usuarios</span>
                </div>
                @if (settings?.plan?.maxClients) {
                  <div class="plan-detail">
                    <mat-icon>contacts</mat-icon>
                    <span>Hasta {{ settings?.plan?.maxClients }} clientes</span>
                  </div>
                }
                <div class="plan-detail">
                  <mat-icon>payments</mat-icon>
                  <span>{{ settings?.plan?.price | currency:'USD' }}/mes</span>
                </div>
              </div>
              <div class="plan-status">
                <span class="status-badge" [class]="settings?.status?.toLowerCase()">
                  {{ getStatusLabel(settings?.status) }}
                </span>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Historial de Facturación -->
        <mat-card class="billing-card">
          <mat-card-header>
            <mat-card-title>Historial de Facturacion</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (loadingInvoices) {
              <div class="loading-invoices"><mat-spinner diameter="30"></mat-spinner></div>
            } @else if (invoices.length === 0) {
              <p class="no-invoices">No hay facturas aun</p>
            } @else {
              <table mat-table [dataSource]="invoices" class="full-width">
                <ng-container matColumnDef="invoiceNumber">
                  <th mat-header-cell *matHeaderCellDef>N° Factura</th>
                  <td mat-cell *matCellDef="let i">{{ i.invoiceNumber }}</td>
                </ng-container>

                <ng-container matColumnDef="period">
                  <th mat-header-cell *matHeaderCellDef>Periodo</th>
                  <td mat-cell *matCellDef="let i">
                    {{ i.periodStart | date:'dd/MM' }} - {{ i.periodEnd | date:'dd/MM/yy' }}
                  </td>
                </ng-container>

                <ng-container matColumnDef="amount">
                  <th mat-header-cell *matHeaderCellDef>Monto</th>
                  <td mat-cell *matCellDef="let i">\${{ i.amount | number:'1.2-2' }}</td>
                </ng-container>

                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Estado</th>
                  <td mat-cell *matCellDef="let i">
                    <span class="invoice-status" [class]="i.status.toLowerCase()">
                      {{ getInvoiceStatusLabel(i.status) }}
                    </span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="dueDate">
                  <th mat-header-cell *matHeaderCellDef>Vencimiento</th>
                  <td mat-cell *matCellDef="let i">{{ i.dueDate | date:'dd/MM/yy' }}</td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="invoiceColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: invoiceColumns;"></tr>
              </table>
            }
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .settings-page {
      max-width: 900px;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 50px;
    }

    .settings-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 24px;
    }

    @media (max-width: 768px) {
      .settings-grid {
        grid-template-columns: 1fr;
      }
    }

    mat-card {
      height: fit-content;
    }

    mat-card-content {
      padding-top: 16px;
    }

    .full-width {
      width: 100%;
    }

    .form-row {
      display: flex;
      gap: 16px;
    }

    .form-row mat-form-field {
      flex: 1;
    }

    @media (max-width: 600px) {
      .form-row {
        flex-direction: column;
        gap: 0;
      }
    }

    .actions {
      margin-top: 16px;
      display: flex;
      justify-content: flex-end;
    }

    .actions button mat-icon {
      margin-right: 8px;
    }

    .plan-info {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 8px 0;
    }

    .plan-detail {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #555;
    }

    .plan-detail mat-icon {
      color: #667eea;
    }

    .plan-status {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #eee;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-badge.active {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-badge.suspended {
      background: #fff3e0;
      color: #ef6c00;
    }

    .status-badge.inactive {
      background: #ffebee;
      color: #c62828;
    }

    .billing-card {
      margin-top: 24px;
    }

    .loading-invoices {
      display: flex;
      justify-content: center;
      padding: 24px;
    }

    .no-invoices {
      text-align: center;
      color: #999;
      padding: 24px;
    }

    .invoice-status {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
    }

    .invoice-status.pending {
      background: #fff8e1;
      color: #f57f17;
    }

    .invoice-status.paid {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .invoice-status.overdue {
      background: #ffebee;
      color: #c62828;
    }

    .invoice-status.cancelled {
      background: #eceff1;
      color: #546e7a;
    }
  `]
})
export class SettingsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private settingsService = inject(SettingsService);
  private invoiceService = inject(InvoiceService);
  private snackBar = inject(MatSnackBar);

  settings: TenantDetail | null = null;
  loading = true;
  saving = false;
  loadingInvoices = true;
  invoices: TenantInvoice[] = [];
  invoiceColumns = ['invoiceNumber', 'period', 'amount', 'status', 'dueDate'];

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: [''],
    phone: [''],
    address: [''],
    timezone: ['America/Argentina/Buenos_Aires']
  });

  ngOnInit(): void {
    this.loadSettings();
    this.loadInvoices();
  }

  loadInvoices(): void {
    this.invoiceService.getMyBilling(1, 10).subscribe({
      next: (response) => {
        this.loadingInvoices = false;
        if (response.success && response.data) {
          this.invoices = response.data.items;
        }
      },
      error: () => this.loadingInvoices = false
    });
  }

  getInvoiceStatusLabel(status: InvoiceStatus): string {
    const labels: Record<string, string> = {
      'Pending': 'Pendiente',
      'Paid': 'Pagado',
      'Overdue': 'Vencido',
      'Cancelled': 'Cancelado'
    };
    return labels[status] || status;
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
            timezone: response.data.timezone || 'America/Argentina/Buenos_Aires'
          });
        }
      },
      error: () => this.loading = false
    });
  }

  getStatusLabel(status?: string): string {
    const labels: Record<string, string> = {
      'Active': 'Activo',
      'Suspended': 'Suspendido',
      'Inactive': 'Inactivo'
    };
    return labels[status || ''] || status || '';
  }

  save(): void {
    if (this.form.invalid) return;

    this.saving = true;
    this.settingsService.updateSettings(this.form.value).subscribe({
      next: (response) => {
        this.saving = false;
        if (response.success) {
          this.snackBar.open('Cambios guardados', 'Cerrar', { duration: 3000 });
        } else {
          this.snackBar.open(response.message || 'Error al guardar', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.saving = false;
        this.snackBar.open(err.error?.message || 'Error al guardar', 'Cerrar', { duration: 5000 });
      }
    });
  }
}
