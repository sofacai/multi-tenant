import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Router } from '@angular/router';
import { InvoiceService } from '../../../core/services/invoice.service';
import { InvoiceListItem, InvoiceStatus } from '../../../core/models';
import { MarkPaidDialogComponent } from './mark-paid-dialog.component';
import { SendReminderDialogComponent } from './send-reminder-dialog.component';

@Component({
  selector: 'app-invoices-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    MatChipsModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  template: `
    <div class="invoices-page">
      <div class="header">
        <h1>Facturacion</h1>
        <button mat-raised-button color="accent" (click)="generateHistorical()" [disabled]="generatingHistorical">
          @if (generatingHistorical) {
            <mat-spinner diameter="20"></mat-spinner>
          } @else {
            <mat-icon>history</mat-icon>
            Generar Historico
          }
        </button>
      </div>

      <mat-card>
        <mat-card-content>
          <!-- Period quick filters -->
          <div class="period-filters">
            <button mat-stroked-button [class.active]="selectedPeriod === 'thisMonth'" (click)="setPeriod('thisMonth')">Este mes</button>
            <button mat-stroked-button [class.active]="selectedPeriod === 'lastMonth'" (click)="setPeriod('lastMonth')">Mes anterior</button>
            <button mat-stroked-button [class.active]="selectedPeriod === 'thisQuarter'" (click)="setPeriod('thisQuarter')">Este trimestre</button>
            <button mat-stroked-button [class.active]="selectedPeriod === 'thisYear'" (click)="setPeriod('thisYear')">Este año</button>
            <button mat-stroked-button [class.active]="selectedPeriod === 'all'" (click)="setPeriod('all')">Todo</button>
          </div>

          <div class="filters">
            <mat-form-field appearance="outline">
              <mat-label>Buscar</mat-label>
              <input matInput [(ngModel)]="search" (keyup.enter)="loadInvoices()" placeholder="Tenant o N° factura">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Estado</mat-label>
              <mat-select [(ngModel)]="statusFilter" (selectionChange)="loadInvoices()">
                <mat-option [value]="null">Todos</mat-option>
                <mat-option value="Pending">Pendiente</mat-option>
                <mat-option value="Paid">Pagado</mat-option>
                <mat-option value="Overdue">Vencido</mat-option>
                <mat-option value="Cancelled">Cancelado</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Desde</mat-label>
              <input matInput [matDatepicker]="pickerFrom" [(ngModel)]="dateFrom" (dateChange)="onDateChange()">
              <mat-datepicker-toggle matIconSuffix [for]="pickerFrom"></mat-datepicker-toggle>
              <mat-datepicker #pickerFrom></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Hasta</mat-label>
              <input matInput [matDatepicker]="pickerTo" [(ngModel)]="dateTo" (dateChange)="onDateChange()">
              <mat-datepicker-toggle matIconSuffix [for]="pickerTo"></mat-datepicker-toggle>
              <mat-datepicker #pickerTo></mat-datepicker>
            </mat-form-field>
          </div>

          <!-- Stats cards -->
          <div class="stats-row">
            <div class="stat-card pending">
              <div class="stat-value">{{ pendingCount }}</div>
              <div class="stat-label">Pendientes</div>
            </div>
            <div class="stat-card overdue">
              <div class="stat-value">{{ overdueCount }}</div>
              <div class="stat-label">Vencidos</div>
            </div>
            <div class="stat-card paid">
              <div class="stat-value">\${{ paidAmount | number:'1.0-0' }}</div>
              <div class="stat-label">Cobrado</div>
              <div class="stat-count">{{ paidCount }} pagos</div>
            </div>
          </div>

          @if (loading) {
            <div class="loading">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else {
            <table mat-table [dataSource]="invoices" class="full-width">
              <ng-container matColumnDef="invoiceNumber">
                <th mat-header-cell *matHeaderCellDef>N° Factura</th>
                <td mat-cell *matCellDef="let i">
                  <strong>{{ i.invoiceNumber }}</strong>
                </td>
              </ng-container>

              <ng-container matColumnDef="tenant">
                <th mat-header-cell *matHeaderCellDef>Tenant</th>
                <td mat-cell *matCellDef="let i">
                  <strong>{{ i.tenantName }}</strong>
                  <br><small>{{ i.tenantSlug }}</small>
                </td>
              </ng-container>

              <ng-container matColumnDef="period">
                <th mat-header-cell *matHeaderCellDef>Período</th>
                <td mat-cell *matCellDef="let i">
                  {{ i.periodStart | date:'dd/MM' }} - {{ i.periodEnd | date:'dd/MM/yy' }}
                </td>
              </ng-container>

              <ng-container matColumnDef="amount">
                <th mat-header-cell *matHeaderCellDef>Monto</th>
                <td mat-cell *matCellDef="let i">
                  <strong>\${{ i.amount | number:'1.2-2' }}</strong>
                </td>
              </ng-container>

              <ng-container matColumnDef="dueDate">
                <th mat-header-cell *matHeaderCellDef>Vencimiento</th>
                <td mat-cell *matCellDef="let i">
                  {{ i.dueDate | date:'dd/MM/yy' }}
                  @if (isOverdue(i)) {
                    <br><small class="text-danger">Vencido</small>
                  }
                </td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let i">
                  <span class="status-badge" [class]="getStatusClass(i.status)">{{ getStatusLabel(i.status) }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let i">
                  <button mat-icon-button [matMenuTriggerFor]="menu">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #menu="matMenu">
                    @if (i.status === 'Pending' || i.status === 'Overdue') {
                      <button mat-menu-item (click)="openMarkPaidDialog(i)">
                        <mat-icon>paid</mat-icon> Marcar Pagado
                      </button>
                      <button mat-menu-item (click)="openSendReminderDialog(i)">
                        <mat-icon>email</mat-icon> Enviar Recordatorio
                      </button>
                    }
                    <button mat-menu-item (click)="viewTenantDetail(i)">
                      <mat-icon>store</mat-icon> Ver Tenant
                    </button>
                  </mat-menu>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>

            <mat-paginator
              [length]="totalCount"
              [pageSize]="pageSize"
              [pageIndex]="page - 1"
              [pageSizeOptions]="[10, 25, 50]"
              (page)="onPageChange($event)">
            </mat-paginator>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .filters {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }

    .stats-row {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;
    }

    .stat-card {
      flex: 1;
      padding: 16px;
      border-radius: 8px;
      text-align: center;
    }

    .stat-card.pending {
      background: #fff8e1;
      border: 1px solid #ffb300;
    }

    .stat-card.overdue {
      background: #ffebee;
      border: 1px solid #e53935;
    }

    .stat-card.paid {
      background: #e8f5e9;
      border: 1px solid #43a047;
    }

    .stat-value {
      font-size: 28px;
      font-weight: bold;
    }

    .stat-label {
      font-size: 12px;
      color: #666;
      margin-top: 4px;
    }

    .stat-count {
      font-size: 11px;
      color: #999;
      margin-top: 2px;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 40px;
    }

    .full-width {
      width: 100%;
    }

    .status-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-badge.pending {
      background: #fff8e1;
      color: #f57f17;
    }

    .status-badge.paid {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-badge.overdue {
      background: #ffebee;
      color: #c62828;
    }

    .status-badge.cancelled {
      background: #eceff1;
      color: #546e7a;
    }

    .text-danger {
      color: #c62828;
    }

    .period-filters {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }

    .period-filters button {
      border-radius: 20px;
    }

    .period-filters button.active {
      background: #667eea;
      color: white;
    }

    .filters {
      flex-wrap: wrap;
    }

    .filters mat-form-field {
      min-width: 150px;
    }
  `]
})
export class InvoicesListComponent implements OnInit {
  private invoiceService = inject(InvoiceService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  invoices: InvoiceListItem[] = [];
  loading = true;
  totalCount = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter: InvoiceStatus | null = null;
  dateFrom: Date | null = null;
  dateTo: Date | null = null;
  selectedPeriod: string = 'thisMonth';
  generatingHistorical = false;

  pendingCount = 0;
  overdueCount = 0;
  paidAmount = 0;
  paidCount = 0;

  displayedColumns = ['invoiceNumber', 'tenant', 'period', 'amount', 'dueDate', 'status', 'actions'];

  ngOnInit(): void {
    this.setPeriod('thisMonth');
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
      case 'thisYear':
        this.dateFrom = new Date(now.getFullYear(), 0, 1);
        this.dateTo = new Date(now.getFullYear(), 11, 31);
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

  onDateChange(): void {
    this.selectedPeriod = '';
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
          this.snackBar.open(response.message || 'Facturas generadas', 'Cerrar', { duration: 3000 });
          this.loadInvoices();
          this.loadStats();
        }
      },
      error: () => {
        this.generatingHistorical = false;
        this.snackBar.open('Error al generar facturas', 'Cerrar', { duration: 5000 });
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
      this.search || undefined,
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

    // Load pending count for selected period
    this.invoiceService.getInvoices(1, 1, undefined, 'Pending', undefined, dateFromStr, dateToStr).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.pendingCount = response.data.totalCount;
        }
      }
    });

    // Load overdue count for selected period
    this.invoiceService.getInvoices(1, 1, undefined, 'Overdue', undefined, dateFromStr, dateToStr).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.overdueCount = response.data.totalCount;
        }
      }
    });

    // Load paid for selected period
    this.invoiceService.getInvoices(1, 1000, undefined, 'Paid', undefined, dateFromStr, dateToStr).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.paidCount = response.data.totalCount;
          this.paidAmount = response.data.items
            .reduce((sum: number, i: InvoiceListItem) => sum + i.amount, 0);
        }
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadInvoices();
  }

  getStatusLabel(status: InvoiceStatus): string {
    switch (status) {
      case 'Pending': return 'Pendiente';
      case 'Paid': return 'Pagado';
      case 'Overdue': return 'Vencido';
      case 'Cancelled': return 'Cancelado';
      default: return String(status);
    }
  }

  getStatusClass(status: InvoiceStatus): string {
    return status.toLowerCase();
  }

  isOverdue(invoice: InvoiceListItem): boolean {
    return invoice.status === 'Pending' && new Date(invoice.dueDate) < new Date();
  }

  openMarkPaidDialog(invoice: InvoiceListItem): void {
    const dialogRef = this.dialog.open(MarkPaidDialogComponent, {
      width: '500px',
      data: { invoice }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadInvoices();
        this.loadStats();
        this.snackBar.open('Factura marcada como pagada', 'Cerrar', { duration: 3000 });
      }
    });
  }

  openSendReminderDialog(invoice: InvoiceListItem): void {
    const dialogRef = this.dialog.open(SendReminderDialogComponent, {
      width: '500px',
      data: { invoice }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.snackBar.open('Recordatorio enviado', 'Cerrar', { duration: 3000 });
      }
    });
  }

  viewTenantDetail(invoice: InvoiceListItem): void {
    this.router.navigate(['/admin/tenants', invoice.tenantId]);
  }
}
