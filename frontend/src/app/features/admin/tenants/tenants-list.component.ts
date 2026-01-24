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
import { Router } from '@angular/router';
import { TenantService, PlanService } from '../../../core/services';
import { Tenant, TenantStatus, PlanSummary } from '../../../core/models';
import { TenantFormDialogComponent } from './tenant-form-dialog.component';

@Component({
  selector: 'app-tenants-list',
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
    MatSnackBarModule
  ],
  template: `
    <div class="tenants-page">
      <div class="header">
        <h1>Tenants</h1>
        <button mat-raised-button color="primary" (click)="openCreateDialog()">
          <mat-icon>add</mat-icon> Nuevo Tenant
        </button>
      </div>

      <mat-card>
        <mat-card-content>
          <div class="filters">
            <mat-form-field appearance="outline">
              <mat-label>Buscar</mat-label>
              <input matInput [(ngModel)]="search" (keyup.enter)="loadTenants()" placeholder="Nombre o slug">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Estado</mat-label>
              <mat-select [(ngModel)]="statusFilter" (selectionChange)="loadTenants()">
                <mat-option [value]="null">Todos</mat-option>
                <mat-option value="Active">Activo</mat-option>
                <mat-option value="Inactive">Inactivo</mat-option>
                <mat-option value="Unpaid">Impago</mat-option>
                <mat-option value="Suspended">Suspendido</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          @if (loading) {
            <div class="loading">
              <mat-spinner diameter="40"></mat-spinner>
            </div>
          } @else {
            <table mat-table [dataSource]="tenants" class="full-width">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Nombre</th>
                <td mat-cell *matCellDef="let t">
                  <strong>{{ t.name }}</strong>
                  <br><small>{{ t.slug }}</small>
                </td>
              </ng-container>

              <ng-container matColumnDef="plan">
                <th mat-header-cell *matHeaderCellDef>Plan</th>
                <td mat-cell *matCellDef="let t">{{ t.plan?.name }}</td>
              </ng-container>

              <ng-container matColumnDef="users">
                <th mat-header-cell *matHeaderCellDef>Usuarios</th>
                <td mat-cell *matCellDef="let t">{{ t.usersCount }}</td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let t">
                  <span class="status-badge" [class]="getStatusClass(t.status)">{{ getStatusLabel(t.status) }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="createdAt">
                <th mat-header-cell *matHeaderCellDef>Creado</th>
                <td mat-cell *matCellDef="let t">{{ t.createdAt | date:'short' }}</td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let t">
                  <button mat-icon-button [matMenuTriggerFor]="menu">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #menu="matMenu">
                    <button mat-menu-item (click)="viewDetail(t)">
                      <mat-icon>visibility</mat-icon> Ver Detalle
                    </button>
                    <button mat-menu-item (click)="openEditDialog(t)">
                      <mat-icon>edit</mat-icon> Editar
                    </button>
                    <div class="menu-divider"></div>
                    <small class="menu-label">Cambiar estado:</small>
                    @if (t.status !== 'Active') {
                      <button mat-menu-item (click)="updateStatus(t, 'Active')">
                        <mat-icon>check_circle</mat-icon> Activar
                      </button>
                    }
                    @if (t.status !== 'Inactive') {
                      <button mat-menu-item (click)="updateStatus(t, 'Inactive')">
                        <mat-icon>pause_circle</mat-icon> Inactivar
                      </button>
                    }
                    @if (t.status !== 'Unpaid') {
                      <button mat-menu-item (click)="updateStatus(t, 'Unpaid')">
                        <mat-icon>money_off</mat-icon> Marcar Impago
                      </button>
                    }
                    @if (t.status !== 'Suspended') {
                      <button mat-menu-item (click)="updateStatus(t, 'Suspended')">
                        <mat-icon>block</mat-icon> Suspender
                      </button>
                    }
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

    .status-badge.active {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-badge.inactive {
      background: #fff3e0;
      color: #ef6c00;
    }

    .status-badge.suspended {
      background: #ffebee;
      color: #c62828;
    }

    .status-badge.unpaid {
      background: #fce4ec;
      color: #ad1457;
    }

    .menu-divider {
      border-top: 1px solid #eee;
      margin: 8px 0;
    }

    .menu-label {
      padding: 4px 16px;
      color: #666;
      display: block;
    }
  `]
})
export class TenantsListComponent implements OnInit {
  private tenantService = inject(TenantService);
  private planService = inject(PlanService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  tenants: Tenant[] = [];
  plans: PlanSummary[] = [];
  loading = true;
  totalCount = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter: TenantStatus | null = null;

  displayedColumns = ['name', 'plan', 'users', 'status', 'createdAt', 'actions'];

  ngOnInit(): void {
    this.loadPlans();
    this.loadTenants();
  }

  loadPlans(): void {
    this.planService.getPlans(true).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.plans = response.data;
        }
      }
    });
  }

  loadTenants(): void {
    this.loading = true;
    this.tenantService.getTenants(this.page, this.pageSize, this.search || undefined, this.statusFilter || undefined)
      .subscribe({
        next: (response) => {
          this.loading = false;
          if (response.success && response.data) {
            this.tenants = response.data.items;
            this.totalCount = response.data.totalCount;
          }
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadTenants();
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(TenantFormDialogComponent, {
      width: '500px',
      data: { plans: this.plans }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTenants();
      }
    });
  }

  openEditDialog(tenant: Tenant): void {
    const dialogRef = this.dialog.open(TenantFormDialogComponent, {
      width: '500px',
      data: { tenant, plans: this.plans }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTenants();
      }
    });
  }

  getStatusLabel(status: TenantStatus): string {
    switch (status) {
      case TenantStatus.Active: return 'Activo';
      case TenantStatus.Inactive: return 'Inactivo';
      case TenantStatus.Unpaid: return 'Impago';
      case TenantStatus.Suspended: return 'Suspendido';
      default: return String(status);
    }
  }

  getStatusClass(status: TenantStatus): string {
    return String(status).toLowerCase();
  }

  updateStatus(tenant: Tenant, status: string): void {
    this.tenantService.updateTenantStatus(tenant.id, { status: status as TenantStatus })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Estado actualizado', 'Cerrar', { duration: 3000 });
            this.loadTenants();
          } else {
            this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
          }
        },
        error: (err) => {
          this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      });
  }

  viewDetail(tenant: Tenant): void {
    this.router.navigate(['/spradmin/tenants', tenant.id]);
  }
}
