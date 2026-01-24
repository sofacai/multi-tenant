import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TenantService, PlanService } from '../../../core/services';
import { TenantDetail, TenantAuditLog, TenantStatus, PlanSummary } from '../../../core/models';

@Component({
  selector: 'app-tenant-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <div class="tenant-detail-page">
      <div class="header">
        <button mat-icon-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>{{ tenant?.name }}</h1>
        <span class="status-badge" [class]="getStatusClass(tenant?.status)">
          {{ getStatusLabel(tenant?.status) }}
        </span>
      </div>

      @if (loading) {
        <div class="loading">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      } @else if (tenant) {
        <div class="content">
          <div class="two-columns">
            <!-- Info Card -->
            <mat-card class="info-card">
              <mat-card-header>
                <mat-card-title>Informacion General</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <div class="info-grid">
                  <div class="info-item">
                    <label>Slug</label>
                    <span>{{ tenant.slug }}</span>
                  </div>
                  <div class="info-item">
                    <label>Email</label>
                    <span>{{ tenant.email || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <label>Telefono</label>
                    <span>{{ tenant.phone || '-' }}</span>
                  </div>
                  <div class="info-item">
                    <label>Plan Actual</label>
                    <span class="plan-badge">{{ tenant.plan?.name }}</span>
                  </div>
                  <div class="info-item">
                    <label>Usuarios</label>
                    <span>{{ tenant.usersCount }}</span>
                  </div>
                  <div class="info-item">
                    <label>Creado</label>
                    <span>{{ tenant.createdAt | date:'short' }}</span>
                  </div>
                </div>

                @if (tenant.subscription) {
                  <div class="subscription-info">
                    <h4>Suscripcion</h4>
                    <p>Estado: <strong>{{ tenant.subscription.status }}</strong></p>
                    <p>Vence: {{ tenant.subscription.currentPeriodEnd | date:'shortDate' }}</p>
                  </div>
                }
              </mat-card-content>
            </mat-card>

            <!-- Admin Card -->
            <mat-card class="admin-card">
              <mat-card-header>
                <mat-card-title>Administrador del Tenant</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                @if (tenant.admin) {
                  <div class="admin-info">
                    <div class="admin-avatar">
                      <mat-icon>person</mat-icon>
                    </div>
                    <div class="admin-details">
                      <strong>{{ tenant.admin.firstName }} {{ tenant.admin.lastName }}</strong>
                      <span>{{ tenant.admin.email }}</span>
                      <small>Desde: {{ tenant.admin.createdAt | date:'shortDate' }}</small>
                    </div>
                  </div>

                  <div class="admin-actions">
                    <h4>Editar Admin</h4>
                    <div class="form-row">
                      <mat-form-field appearance="outline">
                        <mat-label>Email</mat-label>
                        <input matInput [(ngModel)]="adminEmail">
                      </mat-form-field>
                    </div>
                    <div class="form-row two-cols">
                      <mat-form-field appearance="outline">
                        <mat-label>Nombre</mat-label>
                        <input matInput [(ngModel)]="adminFirstName">
                      </mat-form-field>
                      <mat-form-field appearance="outline">
                        <mat-label>Apellido</mat-label>
                        <input matInput [(ngModel)]="adminLastName">
                      </mat-form-field>
                    </div>
                    <button mat-raised-button color="primary" (click)="changeAdmin()">
                      <mat-icon>save</mat-icon> Guardar Cambios
                    </button>

                    <h4>Resetear Contrasena</h4>
                    <div class="form-row">
                      <mat-form-field appearance="outline">
                        <mat-label>Nueva Contrasena</mat-label>
                        <input matInput type="password" [(ngModel)]="newPassword">
                      </mat-form-field>
                      <button mat-raised-button color="warn" (click)="resetPassword()" [disabled]="!newPassword">
                        <mat-icon>lock_reset</mat-icon> Resetear
                      </button>
                    </div>
                  </div>
                } @else if (tenant.pendingAdmin) {
                  <div class="pending-admin-info">
                    <div class="admin-avatar pending">
                      <mat-icon>hourglass_empty</mat-icon>
                    </div>
                    <div class="admin-details">
                      <strong>{{ tenant.pendingAdmin.firstName || '' }} {{ tenant.pendingAdmin.lastName || '' }}</strong>
                      <span>{{ tenant.pendingAdmin.email }}</span>
                      <small class="pending-status" [class.expired]="tenant.pendingAdmin.isExpired">
                        @if (tenant.pendingAdmin.isExpired) {
                          Invitacion expirada
                        } @else {
                          Pendiente de registro - Expira: {{ tenant.pendingAdmin.expiresAt | date:'shortDate' }}
                        }
                      </small>
                    </div>
                  </div>
                  <div class="admin-actions">
                    <button mat-raised-button color="primary" (click)="resendAdminInvitation()">
                      <mat-icon>send</mat-icon> Reenviar Invitacion
                    </button>
                  </div>
                } @else {
                  <div class="no-admin">
                    <mat-icon>person_off</mat-icon>
                    <p>Este tenant no tiene administrador</p>
                    <div class="admin-actions">
                      <h4>Crear Admin</h4>
                      <div class="form-row">
                        <mat-form-field appearance="outline">
                          <mat-label>Email</mat-label>
                          <input matInput [(ngModel)]="adminEmail">
                        </mat-form-field>
                      </div>
                      <div class="form-row two-cols">
                        <mat-form-field appearance="outline">
                          <mat-label>Nombre</mat-label>
                          <input matInput [(ngModel)]="adminFirstName">
                        </mat-form-field>
                        <mat-form-field appearance="outline">
                          <mat-label>Apellido</mat-label>
                          <input matInput [(ngModel)]="adminLastName">
                        </mat-form-field>
                      </div>
                      <button mat-raised-button color="primary" (click)="changeAdmin()">
                        <mat-icon>person_add</mat-icon> Crear Admin
                      </button>
                    </div>
                  </div>
                }
              </mat-card-content>
            </mat-card>
          </div>

          <!-- Actions Card -->
          <mat-card class="actions-card">
            <mat-card-header>
              <mat-card-title>Acciones</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <!-- Change Status -->
              <div class="action-section">
                <h4>Cambiar Estado</h4>
                <div class="action-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Nuevo Estado</mat-label>
                    <mat-select [(ngModel)]="newStatus">
                      <mat-option value="Active">Activo</mat-option>
                      <mat-option value="Inactive">Inactivo</mat-option>
                      <mat-option value="Unpaid">Impago</mat-option>
                      <mat-option value="Suspended">Suspendido</mat-option>
                    </mat-select>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="reason-field">
                    <mat-label>Motivo</mat-label>
                    <input matInput [(ngModel)]="statusReason" placeholder="Motivo del cambio">
                  </mat-form-field>
                  <button mat-raised-button color="primary" (click)="changeStatus()" [disabled]="!newStatus || newStatus === tenant.status">
                    Cambiar Estado
                  </button>
                </div>
              </div>

              <!-- Change Plan -->
              <div class="action-section">
                <h4>Cambiar Plan</h4>
                <div class="action-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Nuevo Plan</mat-label>
                    <mat-select [(ngModel)]="newPlanId">
                      @for (plan of plans; track plan.id) {
                        <mat-option [value]="plan.id">{{ plan.name }} - {{ plan.price | currency }}</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="reason-field">
                    <mat-label>Motivo</mat-label>
                    <input matInput [(ngModel)]="planReason" placeholder="Motivo del cambio">
                  </mat-form-field>
                  <button mat-raised-button color="accent" (click)="changePlan()" [disabled]="!newPlanId || newPlanId === tenant.plan?.id">
                    Cambiar Plan
                  </button>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Audit Log Card -->
          <mat-card class="audit-card">
            <mat-card-header>
              <mat-card-title>Historial de Cambios</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (loadingAudit) {
                <div class="loading">
                  <mat-spinner diameter="30"></mat-spinner>
                </div>
              } @else {
                <table mat-table [dataSource]="auditLogs" class="full-width">
                  <ng-container matColumnDef="createdAt">
                    <th mat-header-cell *matHeaderCellDef>Fecha</th>
                    <td mat-cell *matCellDef="let log">{{ log.createdAt | date:'short' }}</td>
                  </ng-container>

                  <ng-container matColumnDef="eventType">
                    <th mat-header-cell *matHeaderCellDef>Tipo</th>
                    <td mat-cell *matCellDef="let log">
                      <span class="event-badge" [class]="log.eventType.toLowerCase()">
                        {{ getEventTypeLabel(log.eventType) }}
                      </span>
                    </td>
                  </ng-container>

                  <ng-container matColumnDef="description">
                    <th mat-header-cell *matHeaderCellDef>Descripcion</th>
                    <td mat-cell *matCellDef="let log">{{ log.description }}</td>
                  </ng-container>

                  <ng-container matColumnDef="reason">
                    <th mat-header-cell *matHeaderCellDef>Motivo</th>
                    <td mat-cell *matCellDef="let log">{{ log.reason || '-' }}</td>
                  </ng-container>

                  <ng-container matColumnDef="performedBy">
                    <th mat-header-cell *matHeaderCellDef>Realizado por</th>
                    <td mat-cell *matCellDef="let log">{{ log.performedByEmail || 'Sistema' }}</td>
                  </ng-container>

                  <tr mat-header-row *matHeaderRowDef="auditColumns"></tr>
                  <tr mat-row *matRowDef="let row; columns: auditColumns;"></tr>
                </table>

                @if (auditLogs.length === 0) {
                  <div class="empty-state">
                    <mat-icon>history</mat-icon>
                    <p>No hay historial de cambios</p>
                  </div>
                }

                <mat-paginator
                  [length]="auditTotalCount"
                  [pageSize]="auditPageSize"
                  [pageIndex]="auditPage - 1"
                  [pageSizeOptions]="[10, 20, 50]"
                  (page)="onAuditPageChange($event)">
                </mat-paginator>
              }
            </mat-card-content>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }

    .header h1 {
      margin: 0;
      flex-grow: 1;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 40px;
    }

    .content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .two-columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    @media (max-width: 900px) {
      .two-columns {
        grid-template-columns: 1fr;
      }
    }

    .info-card, .admin-card, .actions-card, .audit-card {
      margin-bottom: 0;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 16px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .info-item label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
    }

    .info-item span {
      font-size: 16px;
      font-weight: 500;
    }

    .plan-badge {
      background: #e3f2fd;
      color: #1976d2;
      padding: 4px 12px;
      border-radius: 16px;
      display: inline-block;
    }

    .subscription-info {
      background: #f5f5f5;
      padding: 16px;
      border-radius: 8px;
      margin-top: 16px;
    }

    .subscription-info h4 {
      margin: 0 0 8px 0;
    }

    .subscription-info p {
      margin: 4px 0;
    }

    .admin-info {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
      margin-bottom: 24px;
    }

    .admin-avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: #1976d2;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .admin-avatar.pending {
      background: #ff9800;
    }

    .admin-avatar mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .pending-admin-info {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: #fff3e0;
      border-radius: 8px;
      margin-bottom: 16px;
    }

    .pending-status {
      color: #ff9800;
    }

    .pending-status.expired {
      color: #f44336;
    }

    .admin-details {
      display: flex;
      flex-direction: column;
    }

    .admin-details strong {
      font-size: 18px;
    }

    .admin-details small {
      color: #666;
    }

    .admin-actions h4 {
      margin: 16px 0 12px 0;
      padding-top: 16px;
      border-top: 1px solid #eee;
    }

    .admin-actions h4:first-child {
      margin-top: 0;
      padding-top: 0;
      border-top: none;
    }

    .form-row {
      display: flex;
      gap: 12px;
      margin-bottom: 12px;
      align-items: flex-start;
    }

    .form-row.two-cols {
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    .form-row mat-form-field {
      flex: 1;
    }

    .no-admin {
      text-align: center;
      padding: 24px;
    }

    .no-admin mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #999;
    }

    .no-admin .admin-actions {
      text-align: left;
      margin-top: 24px;
    }

    .action-section {
      margin-bottom: 24px;
      padding-bottom: 24px;
      border-bottom: 1px solid #eee;
    }

    .action-section:last-child {
      margin-bottom: 0;
      padding-bottom: 0;
      border-bottom: none;
    }

    .action-section h4 {
      margin: 0 0 16px 0;
    }

    .action-row {
      display: flex;
      gap: 16px;
      align-items: flex-start;
      flex-wrap: wrap;
    }

    .reason-field {
      flex: 1;
      min-width: 200px;
    }

    .full-width {
      width: 100%;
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

    .event-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .event-badge.created {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .event-badge.statuschange {
      background: #fff3e0;
      color: #ef6c00;
    }

    .event-badge.planchange {
      background: #e3f2fd;
      color: #1976d2;
    }

    .event-badge.dataupdate {
      background: #f3e5f5;
      color: #7b1fa2;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px;
      color: #999;
    }

    .empty-state mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 8px;
    }
  `]
})
export class TenantDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private tenantService = inject(TenantService);
  private planService = inject(PlanService);
  private snackBar = inject(MatSnackBar);

  tenantId = '';
  tenant: TenantDetail | null = null;
  plans: PlanSummary[] = [];
  loading = true;

  // Status change
  newStatus: TenantStatus | null = null;
  statusReason = '';

  // Plan change
  newPlanId = '';
  planReason = '';

  // Admin change
  adminEmail = '';
  adminFirstName = '';
  adminLastName = '';
  newPassword = '';

  // Audit log
  auditLogs: TenantAuditLog[] = [];
  loadingAudit = false;
  auditPage = 1;
  auditPageSize = 10;
  auditTotalCount = 0;
  auditColumns = ['createdAt', 'eventType', 'description', 'reason', 'performedBy'];

  ngOnInit(): void {
    this.tenantId = this.route.snapshot.params['id'];
    this.loadTenant();
    this.loadPlans();
    this.loadAuditLog();
  }

  loadTenant(): void {
    this.loading = true;
    this.tenantService.getTenant(this.tenantId).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.tenant = response.data;
          this.newStatus = response.data.status;
          this.newPlanId = response.data.plan?.id || '';
          // Set admin fields
          if (response.data.admin) {
            this.adminEmail = response.data.admin.email;
            this.adminFirstName = response.data.admin.firstName;
            this.adminLastName = response.data.admin.lastName;
          }
        }
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Error al cargar el tenant', 'Cerrar', { duration: 5000 });
      }
    });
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

  loadAuditLog(): void {
    this.loadingAudit = true;
    this.tenantService.getAuditLog(this.tenantId, undefined, this.auditPage, this.auditPageSize).subscribe({
      next: (response) => {
        this.loadingAudit = false;
        if (response.success && response.data) {
          this.auditLogs = response.data.items;
          this.auditTotalCount = response.data.totalCount;
        }
      },
      error: () => {
        this.loadingAudit = false;
      }
    });
  }

  onAuditPageChange(event: PageEvent): void {
    this.auditPage = event.pageIndex + 1;
    this.auditPageSize = event.pageSize;
    this.loadAuditLog();
  }

  changeStatus(): void {
    if (!this.newStatus || this.newStatus === this.tenant?.status) return;

    this.tenantService.updateTenantStatus(this.tenantId, {
      status: this.newStatus,
      reason: this.statusReason || undefined
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Estado actualizado', 'Cerrar', { duration: 3000 });
          this.statusReason = '';
          this.loadTenant();
          this.loadAuditLog();
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
      }
    });
  }

  changePlan(): void {
    if (!this.newPlanId || this.newPlanId === this.tenant?.plan?.id) return;

    this.tenantService.changeTenantPlan(this.tenantId, {
      newPlanId: this.newPlanId,
      reason: this.planReason || undefined
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Plan actualizado', 'Cerrar', { duration: 3000 });
          this.planReason = '';
          this.loadTenant();
          this.loadAuditLog();
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
      }
    });
  }

  changeAdmin(): void {
    if (!this.adminEmail || !this.adminFirstName || !this.adminLastName) {
      this.snackBar.open('Complete todos los campos del admin', 'Cerrar', { duration: 3000 });
      return;
    }

    this.tenantService.changeTenantAdmin(this.tenantId, {
      email: this.adminEmail,
      firstName: this.adminFirstName,
      lastName: this.adminLastName
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Admin actualizado', 'Cerrar', { duration: 3000 });
          this.loadTenant();
          this.loadAuditLog();
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
      }
    });
  }

  resetPassword(): void {
    if (!this.newPassword) return;

    this.tenantService.resetAdminPassword(this.tenantId, {
      newPassword: this.newPassword
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Contrasena reseteada', 'Cerrar', { duration: 3000 });
          this.newPassword = '';
          this.loadAuditLog();
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
      }
    });
  }

  resendAdminInvitation(): void {
    if (!this.tenant?.pendingAdmin?.invitationId) return;

    this.tenantService.resendAdminInvitation(this.tenantId, this.tenant.pendingAdmin.invitationId).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Invitacion reenviada', 'Cerrar', { duration: 3000 });
          this.loadTenant();
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Error al reenviar invitacion', 'Cerrar', { duration: 5000 });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/spradmin/tenants']);
  }

  getStatusLabel(status: TenantStatus | undefined): string {
    if (!status) return '';
    switch (status) {
      case TenantStatus.Active: return 'Activo';
      case TenantStatus.Inactive: return 'Inactivo';
      case TenantStatus.Unpaid: return 'Impago';
      case TenantStatus.Suspended: return 'Suspendido';
      default: return String(status);
    }
  }

  getStatusClass(status: TenantStatus | undefined): string {
    return status ? String(status).toLowerCase() : '';
  }

  getEventTypeLabel(eventType: string): string {
    switch (eventType) {
      case 'Created': return 'Creado';
      case 'StatusChange': return 'Estado';
      case 'PlanChange': return 'Plan';
      case 'DataUpdate': return 'Datos';
      default: return eventType;
    }
  }
}
