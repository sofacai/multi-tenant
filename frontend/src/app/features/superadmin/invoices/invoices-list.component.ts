import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { InvoiceService } from '../../../core/services/invoice.service';
import { InvoiceListItem, InvoiceStatus } from '../../../core/models';
import { ToastService } from '../../../shared/services';
import { CurrencyArPipe } from '../../../shared/pipes';
import {
  UiCardComponent,
  UiStatCardComponent,
  UiSpinnerComponent,
  UiBadgeComponent,
  UiEmptyStateComponent,
  UiDropdownComponent,
  DropdownItem,
  UiPaginationComponent,
  UiModalComponent,
  UiButtonComponent,
  UiSelectComponent,
  SelectOption
} from '../../../shared/components';

@Component({
  selector: 'app-invoices-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    CurrencyArPipe,
    UiCardComponent,
    UiStatCardComponent,
    UiSpinnerComponent,
    UiBadgeComponent,
    UiEmptyStateComponent,
    UiDropdownComponent,
    UiPaginationComponent,
    UiModalComponent,
    UiButtonComponent,
    UiSelectComponent
  ],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <h1>Facturacion</h1>
          <p class="page-subtitle">Gestiona la facturacion de los tenants</p>
        </div>
        <div class="page-actions">
          <ui-button
            variant="outline"
            icon="history"
            [loading]="generatingHistorical"
            (clicked)="generateHistorical()">
            {{ generatingHistorical ? 'Generando...' : 'Generar Historico' }}
          </ui-button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-row">
        <ui-stat-card
          label="Pendientes"
          [value]="pendingCount"
          icon="schedule"
          color="warning">
        </ui-stat-card>
        <ui-stat-card
          label="Vencidos"
          [value]="overdueCount"
          icon="warning"
          color="danger">
        </ui-stat-card>
        <ui-stat-card
          label="Cobrado"
          [value]="paidAmount | currencyAr"
          [subtitle]="paidCount + ' pagos'"
          icon="payments"
          color="success">
        </ui-stat-card>
      </div>

      <ui-card>
        <div card-header class="header-content">
          <h4>Facturas</h4>
          <div class="header-filters">
            <div class="period-tabs">
              @for (period of periods; track period.value) {
                <button
                  class="period-tab"
                  [class.active]="selectedPeriod === period.value"
                  (click)="setPeriod(period.value)">
                  {{ period.label }}
                </button>
              }
            </div>
            <ui-select
              [options]="statusOptions"
              [(ngModel)]="statusFilter"
              placeholder="Todos los estados"
              (ngModelChange)="loadInvoices()">
            </ui-select>
          </div>
        </div>

        @if (loading) {
          <div class="loading-state">
            <ui-spinner size="lg"></ui-spinner>
          </div>
        } @else {
          <div class="list-content">
            @for (inv of invoices; track inv.id) {
              <div class="list-item" [class.overdue]="isOverdue(inv)">
                <div class="item-main">
                  <div class="item-avatar" [class]="getStatusAvatarClass(inv.status)">
                    <mat-icon>{{ getStatusIcon(inv.status) }}</mat-icon>
                  </div>
                  <div class="item-info">
                    <span class="item-title">{{ inv.tenantName }}</span>
                    <span class="item-sub">
                      {{ inv.invoiceNumber }} · {{ inv.periodStart | date:'dd/MM' }} - {{ inv.periodEnd | date:'dd/MM/yy' }}
                    </span>
                  </div>
                </div>
                <div class="item-meta">
                  <span class="amount">{{ inv.amount | currencyAr }}</span>
                  <span class="due-date" [class.overdue]="isOverdue(inv)">
                    <mat-icon>event</mat-icon>
                    {{ inv.dueDate | date:'dd/MM/yy' }}
                  </span>
                  <ui-badge [variant]="getStatusVariant(inv.status)">
                    {{ getStatusLabel(inv.status) }}
                  </ui-badge>
                  <ui-dropdown
                    [items]="getMenuItems(inv)"
                    (itemSelected)="onMenuAction($event, inv)">
                  </ui-dropdown>
                </div>
              </div>
            } @empty {
              <ui-empty-state
                icon="receipt_long"
                title="No hay facturas"
                description="No hay facturas en este periodo">
              </ui-empty-state>
            }
          </div>

          @if (invoices.length > 0) {
            <ui-pagination
              [currentPage]="page"
              [totalItems]="totalCount"
              [pageSize]="pageSize"
              (pageChange)="goToPage($event)">
            </ui-pagination>
          }
        }
      </ui-card>
    </div>

    <!-- Mark Paid Modal -->
    <ui-modal
      [isOpen]="showMarkPaidModal"
      title="Marcar como Pagado"
      size="md"
      (closed)="closeMarkPaidModal()">
      @if (selectedInvoice) {
        <div class="modal-form">
          <div class="invoice-summary">
            <p><strong>Tenant:</strong> {{ selectedInvoice.tenantName }}</p>
            <p><strong>Factura:</strong> {{ selectedInvoice.invoiceNumber }}</p>
            <p><strong>Monto:</strong> {{ selectedInvoice.amount | currencyAr }}</p>
          </div>
          <div class="form-group">
            <label class="form-label">Referencia de Pago</label>
            <input
              type="text"
              class="form-input"
              [(ngModel)]="paymentReference"
              placeholder="Ej: TRX-123456">
          </div>
          <div class="form-group">
            <label class="form-label">Notas</label>
            <textarea
              class="form-input"
              [(ngModel)]="paymentNotes"
              rows="3"
              placeholder="Notas adicionales..."></textarea>
          </div>
        </div>
      }
      <div modal-footer class="modal-actions">
        <ui-button variant="secondary" (clicked)="closeMarkPaidModal()">Cancelar</ui-button>
        <ui-button variant="primary" [loading]="processing" (clicked)="confirmMarkPaid()">
          Confirmar Pago
        </ui-button>
      </div>
    </ui-modal>

    <!-- Send Reminder Modal -->
    <ui-modal
      [isOpen]="showReminderModal"
      title="Enviar Recordatorio"
      size="md"
      (closed)="closeReminderModal()">
      @if (selectedInvoice) {
        <div class="modal-form">
          <div class="invoice-summary">
            <p><strong>Tenant:</strong> {{ selectedInvoice.tenantName }}</p>
            <p><strong>Factura:</strong> {{ selectedInvoice.invoiceNumber }}</p>
            <p><strong>Monto:</strong> {{ selectedInvoice.amount | currencyAr }}</p>
            <p><strong>Vencimiento:</strong> {{ selectedInvoice.dueDate | date:'dd/MM/yyyy' }}</p>
          </div>
          <div class="form-group">
            <label class="form-label">Mensaje Adicional</label>
            <textarea
              class="form-input"
              [(ngModel)]="reminderMessage"
              rows="4"
              placeholder="Mensaje opcional para incluir en el recordatorio..."></textarea>
          </div>
        </div>
      }
      <div modal-footer class="modal-actions">
        <ui-button variant="secondary" (clicked)="closeReminderModal()">Cancelar</ui-button>
        <ui-button variant="primary" icon="email" [loading]="processing" (clicked)="confirmSendReminder()">
          Enviar Recordatorio
        </ui-button>
      </div>
    </ui-modal>
  `,
  styles: [`
    .stats-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--space-4);
      margin-bottom: var(--space-5);
    }

    @media (max-width: 768px) {
      .stats-row {
        grid-template-columns: 1fr;
      }
    }

    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .header-filters {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .period-tabs {
      display: flex;
      gap: 2px;
      background: var(--bg-input);
      padding: 3px;
      border-radius: var(--radius-md);
    }

    .period-tab {
      padding: 6px 12px;
      font-size: 0.75rem;
      font-weight: 500;
      border: none;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .period-tab:hover {
      color: var(--text-dark);
    }

    .period-tab.active {
      background: var(--bg-card);
      color: var(--primary);
      box-shadow: var(--shadow-xs);
    }

    ui-select {
      min-width: 180px;
    }

    .loading-state {
      display: flex;
      justify-content: center;
      padding: var(--space-8);
    }

    .list-content {
      padding: 0;
    }

    .list-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-3) var(--space-4);
      border-bottom: 1px solid var(--border-light);
      transition: all 0.15s ease;
      flex-wrap: nowrap;
      gap: var(--space-4);
    }

    .list-item:hover {
      background: var(--bg-hover);
    }

    .list-item:last-child {
      border-bottom: none;
    }

    .list-item.overdue {
      background: rgba(239, 68, 68, 0.03);
    }

    .item-main {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex: 1;
      min-width: 0;
    }

    .item-avatar {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }

    .avatar-pending {
      background: linear-gradient(135deg, var(--warning) 0%, #fbbf24 100%);
    }

    .avatar-paid {
      background: linear-gradient(135deg, var(--success) 0%, #34d399 100%);
    }

    .avatar-overdue {
      background: linear-gradient(135deg, var(--danger) 0%, #f87171 100%);
    }

    .avatar-cancelled {
      background: linear-gradient(135deg, #94a3b8 0%, #cbd5e1 100%);
    }

    .item-info {
      min-width: 0;
      flex: 1;
    }

    .item-title {
      display: block;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-dark);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item-sub {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item-meta {
      display: flex;
      align-items: center;
      gap: var(--space-4);
      flex-shrink: 0;
    }

    .amount {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-dark);
      min-width: 80px;
      text-align: right;
    }

    .due-date {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 0.75rem;
      color: var(--text-muted);
      min-width: 90px;

      mat-icon {
        font-size: 14px;
        width: 14px;
        height: 14px;
      }
    }

    .due-date.overdue {
      color: var(--danger);
    }

    .modal-form {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .invoice-summary {
      background: var(--bg-input);
      padding: var(--space-4);
      border-radius: var(--radius-md);

      p {
        margin: 0 0 var(--space-2) 0;
        font-size: 0.875rem;
        color: var(--text-default);
      }

      p:last-child {
        margin-bottom: 0;
      }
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
      resize: vertical;
    }

    .form-input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-light);
    }

    .modal-actions {
      display: flex;
      gap: var(--space-3);
      justify-content: flex-end;
    }

    /* Mobile Responsive */
    @media (max-width: 768px) {
      .stats-row {
        grid-template-columns: repeat(3, 1fr);
        gap: var(--space-2);
      }

      .header-content {
        flex-wrap: wrap;
        gap: var(--space-2);
      }

      .header-content h4 {
        width: 100%;
      }

      .header-filters {
        width: 100%;
        justify-content: space-between;

        .period-tabs {
          flex: 1;
        }

        ui-select {
          width: 120px !important;
          min-width: 100px !important;
        }
      }

      .period-tab {
        padding: 5px 8px;
        font-size: 0.6875rem;
      }

      .item-meta {
        gap: var(--space-2);
      }

      .amount {
        min-width: 60px;
        font-size: 0.8125rem;
      }

      .due-date {
        display: none;
      }

      .item-avatar {
        width: 32px;
        height: 32px;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }
      }

      .item-title {
        font-size: 0.8125rem;
        max-width: 120px;
      }

      .item-sub {
        font-size: 0.6875rem;
        max-width: 120px;
      }
    }

    @media (max-width: 480px) {
      .stats-row {
        grid-template-columns: 1fr 1fr 1fr;
      }

      .period-tabs {
        display: none;
      }

      .header-filters {
        justify-content: flex-end;
      }

      .item-main {
        gap: var(--space-2);
      }

      .item-title {
        max-width: 100px;
      }

      .item-sub {
        max-width: 100px;
      }

      .amount {
        min-width: 55px;
        font-size: 0.75rem;
      }
    }
  `]
})
export class InvoicesListComponent implements OnInit {
  private invoiceService = inject(InvoiceService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  invoices: InvoiceListItem[] = [];
  loading = true;
  totalCount = 0;
  page = 1;
  pageSize = 10;
  statusFilter: InvoiceStatus | null = null;
  dateFrom: Date | null = null;
  dateTo: Date | null = null;
  selectedPeriod = 'thisMonth';
  generatingHistorical = false;

  pendingCount = 0;
  overdueCount = 0;
  paidAmount = 0;
  paidCount = 0;

  // Modal states
  showMarkPaidModal = false;
  showReminderModal = false;
  selectedInvoice: InvoiceListItem | null = null;
  processing = false;
  paymentReference = '';
  paymentNotes = '';
  reminderMessage = '';

  periods = [
    { value: 'thisMonth', label: 'Este mes' },
    { value: 'lastMonth', label: 'Anterior' },
    { value: 'thisQuarter', label: 'Trimestre' },
    { value: 'all', label: 'Todo' }
  ];

  statusOptions: SelectOption[] = [
    { value: null, label: 'Todos los estados' },
    { value: 'Pending', label: 'Pendiente' },
    { value: 'Paid', label: 'Pagado' },
    { value: 'Overdue', label: 'Vencido' },
    { value: 'Cancelled', label: 'Cancelado' }
  ];

  ngOnInit(): void {
    this.setPeriod('thisMonth');
  }

  goToPage(newPage: number): void {
    this.page = newPage;
    this.loadInvoices();
  }

  setPeriod(period: string): void {
    this.selectedPeriod = period;
    const now = new Date();

    switch (period) {
      case 'thisMonth':
        this.dateFrom = new Date(now.getFullYear(), now.getMonth(), 1);
        this.dateTo = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case 'lastMonth':
        this.dateFrom = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        this.dateTo = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case 'thisQuarter':
        const quarterStart = Math.floor(now.getMonth() / 3) * 3;
        this.dateFrom = new Date(now.getFullYear(), quarterStart, 1);
        this.dateTo = new Date(now.getFullYear(), quarterStart + 3, 0);
        break;
      case 'all':
        this.dateFrom = null;
        this.dateTo = null;
        break;
    }
    this.page = 1;
    this.loadInvoices();
    this.loadStats();
  }

  generateHistorical(): void {
    this.generatingHistorical = true;
    this.invoiceService.generateHistoricalInvoices(6).subscribe({
      next: (response) => {
        this.generatingHistorical = false;
        if (response.success) {
          this.toastService.success(response.message || 'Facturas generadas');
          this.loadInvoices();
          this.loadStats();
        }
      },
      error: () => {
        this.generatingHistorical = false;
        this.toastService.error('Error al generar facturas');
      }
    });
  }

  loadInvoices(): void {
    this.loading = true;
    const dateFromStr = this.dateFrom ? this.dateFrom.toISOString() : undefined;
    const dateToStr = this.dateTo ? this.dateTo.toISOString() : undefined;

    this.invoiceService.getInvoices(
      this.page,
      this.pageSize,
      undefined,
      this.statusFilter || undefined,
      undefined,
      dateFromStr,
      dateToStr
    ).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.invoices = response.data.items;
          this.totalCount = response.data.totalCount;
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadStats(): void {
    const dateFromStr = this.dateFrom ? this.dateFrom.toISOString() : undefined;
    const dateToStr = this.dateTo ? this.dateTo.toISOString() : undefined;

    this.invoiceService.getInvoices(1, 1, undefined, 'Pending', undefined, dateFromStr, dateToStr).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.pendingCount = response.data.totalCount;
        }
      }
    });

    this.invoiceService.getInvoices(1, 1, undefined, 'Overdue', undefined, dateFromStr, dateToStr).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.overdueCount = response.data.totalCount;
        }
      }
    });

    this.invoiceService.getInvoices(1, 1000, undefined, 'Paid', undefined, dateFromStr, dateToStr).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.paidCount = response.data.totalCount;
          this.paidAmount = response.data.items.reduce((sum: number, i: InvoiceListItem) => sum + i.amount, 0);
        }
      }
    });
  }

  getStatusLabel(status: InvoiceStatus): string {
    const labels: Record<string, string> = {
      'Pending': 'Pendiente',
      'Paid': 'Pagado',
      'Overdue': 'Vencido',
      'Cancelled': 'Cancelado'
    };
    return labels[status] || status;
  }

  getStatusVariant(status: InvoiceStatus): 'pending' | 'paid' | 'overdue' | 'cancelled' | 'secondary' {
    const variants: Record<string, 'pending' | 'paid' | 'overdue' | 'cancelled' | 'secondary'> = {
      'Pending': 'pending',
      'Paid': 'paid',
      'Overdue': 'overdue',
      'Cancelled': 'cancelled'
    };
    return variants[status] || 'secondary';
  }

  getStatusIcon(status: InvoiceStatus): string {
    const icons: Record<string, string> = {
      'Pending': 'schedule',
      'Paid': 'check_circle',
      'Overdue': 'warning',
      'Cancelled': 'cancel'
    };
    return icons[status] || 'receipt';
  }

  getStatusAvatarClass(status: InvoiceStatus): string {
    return 'avatar-' + status.toLowerCase();
  }

  isOverdue(invoice: InvoiceListItem): boolean {
    return invoice.status === 'Pending' && new Date(invoice.dueDate) < new Date();
  }

  getMenuItems(invoice: InvoiceListItem): DropdownItem[] {
    const items: DropdownItem[] = [];

    if (invoice.status === 'Pending' || invoice.status === 'Overdue') {
      items.push(
        { label: 'Marcar Pagado', icon: 'paid', value: 'markPaid' },
        { label: 'Enviar Recordatorio', icon: 'email', value: 'sendReminder' },
        { divider: true, label: '' }
      );
    }

    items.push({ label: 'Ver Tenant', icon: 'store', value: 'viewTenant' });

    return items;
  }

  onMenuAction(item: DropdownItem, invoice: InvoiceListItem): void {
    switch (item.value) {
      case 'markPaid':
        this.openMarkPaidModal(invoice);
        break;
      case 'sendReminder':
        this.openReminderModal(invoice);
        break;
      case 'viewTenant':
        this.router.navigate(['/spradmin/tenants', invoice.tenantId]);
        break;
    }
  }

  openMarkPaidModal(invoice: InvoiceListItem): void {
    this.selectedInvoice = invoice;
    this.paymentReference = '';
    this.paymentNotes = '';
    this.showMarkPaidModal = true;
  }

  closeMarkPaidModal(): void {
    this.showMarkPaidModal = false;
    this.selectedInvoice = null;
  }

  confirmMarkPaid(): void {
    if (!this.selectedInvoice) return;

    this.processing = true;
    const request = {
      paymentMethod: 'Manual',
      paymentReference: this.paymentReference,
      notes: this.paymentNotes
    };
    this.invoiceService.markAsPaid(this.selectedInvoice.id, request).subscribe({
      next: (response) => {
        this.processing = false;
        if (response.success) {
          this.toastService.success('Factura marcada como pagada');
          this.closeMarkPaidModal();
          this.loadInvoices();
          this.loadStats();
        } else {
          this.toastService.error(response.message || 'Error al marcar pago');
        }
      },
      error: () => {
        this.processing = false;
        this.toastService.error('Error al marcar pago');
      }
    });
  }

  openReminderModal(invoice: InvoiceListItem): void {
    this.selectedInvoice = invoice;
    this.reminderMessage = '';
    this.showReminderModal = true;
  }

  closeReminderModal(): void {
    this.showReminderModal = false;
    this.selectedInvoice = null;
  }

  confirmSendReminder(): void {
    if (!this.selectedInvoice) return;

    this.processing = true;
    const request = { customMessage: this.reminderMessage };
    this.invoiceService.sendReminder(this.selectedInvoice.id, request).subscribe({
      next: (response) => {
        this.processing = false;
        if (response.success) {
          this.toastService.success('Recordatorio enviado');
          this.closeReminderModal();
        } else {
          this.toastService.error(response.message || 'Error al enviar recordatorio');
        }
      },
      error: () => {
        this.processing = false;
        this.toastService.error('Error al enviar recordatorio');
      }
    });
  }
}
