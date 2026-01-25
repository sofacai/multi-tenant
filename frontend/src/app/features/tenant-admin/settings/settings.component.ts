import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { SettingsService } from '../../../core/services';
import { InvoiceService } from '../../../core/services/invoice.service';
import { TenantDetail, TenantInvoice, InvoiceStatus } from '../../../core/models';
import { ToastService } from '../../../shared/services';
import { CurrencyArPipe } from '../../../shared/pipes';
import {
  UiCardComponent,
  UiSpinnerComponent,
  UiBadgeComponent,
  BadgeVariant,
  UiEmptyStateComponent,
  UiButtonComponent
} from '../../../shared/components';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    CurrencyArPipe,
    UiCardComponent,
    UiSpinnerComponent,
    UiBadgeComponent,
    UiEmptyStateComponent,
    UiButtonComponent
  ],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <h1>Mi Negocio</h1>
          <p class="page-subtitle">Configura la informacion de tu negocio</p>
        </div>
      </div>

      @if (loading) {
        <div class="loading-state">
          <ui-spinner size="lg" text="Cargando configuracion..."></ui-spinner>
        </div>
      } @else {
        <div class="settings-grid">
          <!-- Información del Negocio -->
          <ui-card title="Informacion del Negocio" subtitle="Datos de contacto y ubicacion">
            <form [formGroup]="form" class="form-content">
              <div class="form-group">
                <label class="form-label">Nombre del Negocio</label>
                <input type="text" class="form-input" formControlName="name">
                <span class="form-hint">Este nombre aparece en el sidebar</span>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Email de contacto</label>
                  <input type="email" class="form-input" formControlName="email">
                </div>
                <div class="form-group">
                  <label class="form-label">Telefono</label>
                  <input type="text" class="form-input" formControlName="phone">
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Direccion</label>
                <input type="text" class="form-input" formControlName="address">
              </div>

              <div class="form-actions">
                <ui-button
                  variant="primary"
                  icon="save"
                  [loading]="saving"
                  [disabled]="form.invalid"
                  (clicked)="save()">
                  Guardar
                </ui-button>
              </div>
            </form>
          </ui-card>

          <!-- Plan y Suscripción -->
          <ui-card title="Plan Actual" [subtitle]="settings?.plan?.name">
            <div class="plan-content">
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
                  <span>{{ settings?.plan?.price | currencyAr }}/mes</span>
                </div>
              </div>
              <div class="plan-status">
                <ui-badge [variant]="getStatusVariant(settings?.status)">
                  {{ getStatusLabel(settings?.status) }}
                </ui-badge>
              </div>
            </div>
          </ui-card>
        </div>

        <!-- Historial de Facturación -->
        <ui-card title="Historial de Facturacion" class="invoices-card">
          @if (loadingInvoices) {
            <div class="loading-state small">
              <ui-spinner></ui-spinner>
            </div>
          } @else if (invoices.length === 0) {
            <ui-empty-state
              icon="receipt_long"
              title="No hay facturas aun"
              description="Las facturas apareceran aqui cuando se generen">
            </ui-empty-state>
          } @else {
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr>
                    <th>N° Factura</th>
                    <th>Periodo</th>
                    <th>Monto</th>
                    <th>Estado</th>
                    <th>Vencimiento</th>
                  </tr>
                </thead>
                <tbody>
                  @for (inv of invoices; track inv.id) {
                    <tr>
                      <td class="cell-main">{{ inv.invoiceNumber }}</td>
                      <td>{{ inv.periodStart | date:'dd/MM' }} - {{ inv.periodEnd | date:'dd/MM/yy' }}</td>
                      <td>{{ inv.amount | currencyAr }}</td>
                      <td>
                        <ui-badge [variant]="getInvoiceStatusVariant(inv.status)">
                          {{ getInvoiceStatusLabel(inv.status) }}
                        </ui-badge>
                      </td>
                      <td>{{ inv.dueDate | date:'dd/MM/yy' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </ui-card>
      }
    </div>
  `,
  styles: [`
    .loading-state {
      display: flex;
      justify-content: center;
      padding: var(--space-8);
    }

    .loading-state.small {
      padding: var(--space-6);
    }

    .settings-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-5);
      margin-bottom: var(--space-5);
    }

    @media (max-width: 1024px) {
      .settings-grid {
        grid-template-columns: 1fr;
      }
    }

    .form-content {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-4);
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .form-label {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-dark);
    }

    .form-input {
      padding: var(--space-2) var(--space-3);
      font-size: 0.875rem;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      background: var(--bg-card);
      color: var(--text-default);
    }

    .form-input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-light);
    }

    .form-hint {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .form-actions {
      margin-top: var(--space-2);
    }

    .plan-content {
      display: flex;
      flex-direction: column;
    }

    .plan-info {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .plan-detail {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      font-size: 0.875rem;
      color: var(--text-default);

      mat-icon {
        color: var(--primary);
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .plan-status {
      margin-top: var(--space-4);
      padding-top: var(--space-4);
      border-top: 1px solid var(--border-light);
    }

    .invoices-card {
      margin-top: var(--space-5);
    }

    .table-container {
      overflow-x: auto;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
    }

    .table th {
      text-align: left;
      padding: var(--space-3) var(--space-4);
      font-size: 0.6875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      background: var(--bg-input);
      border-bottom: 1px solid var(--border-light);
    }

    .table td {
      padding: var(--space-3) var(--space-4);
      font-size: 0.875rem;
      color: var(--text-default);
      border-bottom: 1px solid var(--border-light);
    }

    .table tbody tr:hover {
      background: var(--bg-hover);
    }

    .cell-main {
      font-weight: 500;
      color: var(--text-dark);
    }
  `]
})
export class SettingsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private settingsService = inject(SettingsService);
  private invoiceService = inject(InvoiceService);
  private toastService = inject(ToastService);

  settings: TenantDetail | null = null;
  loading = true;
  saving = false;
  loadingInvoices = true;
  invoices: TenantInvoice[] = [];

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

  getInvoiceStatusVariant(status: InvoiceStatus): BadgeVariant {
    const variants: Record<string, BadgeVariant> = {
      'Pending': 'pending',
      'Paid': 'paid',
      'Overdue': 'overdue',
      'Cancelled': 'cancelled'
    };
    return variants[status] || 'secondary';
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

  getStatusVariant(status?: string): BadgeVariant {
    const variants: Record<string, BadgeVariant> = {
      'Active': 'active',
      'Suspended': 'suspended',
      'Inactive': 'inactive'
    };
    return variants[status || ''] || 'secondary';
  }

  save(): void {
    if (this.form.invalid) return;

    this.saving = true;
    this.settingsService.updateSettings(this.form.value).subscribe({
      next: (response) => {
        this.saving = false;
        if (response.success) {
          this.toastService.success('Cambios guardados');
        } else {
          this.toastService.error(response.message || 'Error al guardar');
        }
      },
      error: (err) => {
        this.saving = false;
        this.toastService.error(err.error?.message || 'Error al guardar');
      }
    });
  }
}
