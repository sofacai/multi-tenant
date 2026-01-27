import { Component, OnInit, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TenantService, PlanService } from '../../../core/services';
import { TenantDetail, TenantAuditLog, TenantStatus, PlanSummary } from '../../../core/models';
import { CurrencyArPipe } from '../../../shared/pipes';
import { UiSelectComponent, SelectOption } from '../../../shared/components';

@Component({
  selector: 'app-tenant-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatIconModule, CurrencyArPipe, UiSelectComponent],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <div class="back-row">
            <button class="btn-icon" (click)="goBack()">
              <mat-icon>arrow_back</mat-icon>
            </button>
            <h1>{{ tenant?.name }}</h1>
            <span class="status-badge" [class]="getStatusClass(tenant?.status)">
              {{ getStatusLabel(tenant?.status) }}
            </span>
          </div>
          <p class="page-subtitle">Detalle y configuracion de la veterinaria</p>
        </div>
      </div>

      @if (loading) {
        <div class="loading-state">
          <div class="spinner spinner-lg"></div>
        </div>
      } @else if (tenant) {
        <div class="detail-page">
          <div class="detail-grid">
            <!-- Info Section -->
            <div class="detail-section">
              <div class="detail-section-header">
                <h3>Informacion General</h3>
              </div>
              <div class="detail-section-content">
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
                    <span class="badge badge-primary">{{ tenant.plan?.name }}</span>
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
                  <div class="info-box" style="margin-top: var(--space-5);">
                    <p><strong>Suscripcion</strong></p>
                    <p>Estado: <strong>{{ tenant.subscription.status }}</strong></p>
                    <p>Vence: {{ tenant.subscription.currentPeriodEnd | date:'shortDate' }}</p>
                  </div>
                }
              </div>
            </div>

            <!-- Admin Section -->
            <div class="detail-section">
              <div class="detail-section-header">
                <h3>Administrador de la Veterinaria</h3>
              </div>
              <div class="detail-section-content">
                @if (tenant.admin) {
                  <div class="user-card">
                    <div class="user-avatar">
                      <mat-icon>person</mat-icon>
                    </div>
                    <div class="user-details">
                      <strong>{{ tenant.admin.firstName }} {{ tenant.admin.lastName }}</strong>
                      <span>{{ tenant.admin.email }}</span>
                      <small>Desde: {{ tenant.admin.createdAt | date:'shortDate' }}</small>
                    </div>
                  </div>

                  <div class="action-section">
                    <h4>Editar Admin</h4>
                    <div class="form-group">
                      <label class="form-label">Email</label>
                      <input type="email" class="form-input" [(ngModel)]="adminEmail">
                    </div>
                    <div class="form-row">
                      <div class="form-group">
                        <label class="form-label">Nombre</label>
                        <input type="text" class="form-input" [(ngModel)]="adminFirstName">
                      </div>
                      <div class="form-group">
                        <label class="form-label">Apellido</label>
                        <input type="text" class="form-input" [(ngModel)]="adminLastName">
                      </div>
                    </div>
                    <button class="btn btn-primary" (click)="changeAdmin()">
                      <mat-icon>save</mat-icon> Guardar Cambios
                    </button>
                  </div>

                  <div class="action-section">
                    <h4>Resetear Contrasena</h4>
                    <div class="action-row">
                      <div class="form-group">
                        <input type="password" class="form-input" [(ngModel)]="newPassword" placeholder="Nueva contrasena">
                      </div>
                      <button class="btn btn-outline" (click)="resetPassword()" [disabled]="!newPassword">
                        <mat-icon>lock_reset</mat-icon> Resetear
                      </button>
                    </div>
                  </div>
                } @else if (tenant.pendingAdmin) {
                  <div class="user-card" style="background: var(--warning-light); border-color: var(--warning);">
                    <div class="user-avatar avatar-pending">
                      <mat-icon>hourglass_empty</mat-icon>
                    </div>
                    <div class="user-details">
                      <strong>{{ tenant.pendingAdmin.firstName || '' }} {{ tenant.pendingAdmin.lastName || '' }}</strong>
                      <span>{{ tenant.pendingAdmin.email }}</span>
                      @if (tenant.pendingAdmin.isExpired) {
                        <small class="text-danger">Invitacion expirada</small>
                      } @else {
                        <small class="text-warning">Pendiente - Expira: {{ tenant.pendingAdmin.expiresAt | date:'shortDate' }}</small>
                      }
                    </div>
                  </div>
                  <button class="btn btn-primary" (click)="resendAdminInvitation()">
                    <mat-icon>send</mat-icon> Reenviar Invitacion
                  </button>
                } @else {
                  <div class="empty-state" style="min-height: 100px;">
                    <mat-icon>person_off</mat-icon>
                    <span>Esta veterinaria no tiene administrador</span>
                  </div>

                  <div class="action-section" style="margin-top: var(--space-4);">
                    <h4>Crear Admin</h4>
                    <div class="form-group">
                      <label class="form-label">Email</label>
                      <input type="email" class="form-input" [(ngModel)]="adminEmail">
                    </div>
                    <div class="form-row">
                      <div class="form-group">
                        <label class="form-label">Nombre</label>
                        <input type="text" class="form-input" [(ngModel)]="adminFirstName">
                      </div>
                      <div class="form-group">
                        <label class="form-label">Apellido</label>
                        <input type="text" class="form-input" [(ngModel)]="adminLastName">
                      </div>
                    </div>
                    <button class="btn btn-primary" (click)="changeAdmin()">
                      <mat-icon>person_add</mat-icon> Crear Admin
                    </button>
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Actions Section -->
          <div class="detail-section">
            <div class="detail-section-header">
              <h3>Acciones</h3>
            </div>
            <div class="detail-section-content">
              <div class="action-section">
                <h4>Cambiar Estado</h4>
                <div class="action-row">
                  <div class="form-group" style="min-width: 160px;">
                    <ui-select
                      [options]="statusOptions"
                      [(ngModel)]="newStatus"
                      placeholder="Seleccionar estado...">
                    </ui-select>
                  </div>
                  <div class="form-group" style="flex: 2;">
                    <input type="text" class="form-input" [(ngModel)]="statusReason" placeholder="Motivo del cambio">
                  </div>
                  <button class="btn btn-primary" (click)="changeStatus()" [disabled]="!newStatus || newStatus === tenant.status">
                    Cambiar Estado
                  </button>
                </div>
              </div>

              <div class="action-section">
                <h4>Cambiar Plan</h4>
                <div class="action-row">
                  <div class="form-group" style="min-width: 200px;">
                    <ui-select
                      [options]="planOptions"
                      [(ngModel)]="newPlanId"
                      placeholder="Seleccionar plan...">
                    </ui-select>
                  </div>
                  <div class="form-group" style="flex: 2;">
                    <input type="text" class="form-input" [(ngModel)]="planReason" placeholder="Motivo del cambio">
                  </div>
                  <button class="btn btn-outline" (click)="changePlan()" [disabled]="!newPlanId || newPlanId === tenant.plan?.id">
                    Cambiar Plan
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Audit Log Section -->
          <div class="detail-section">
            <div class="detail-section-header">
              <h3>Historial de Cambios</h3>
            </div>
            @if (loadingAudit) {
              <div class="loading-state" style="min-height: 150px;">
                <div class="spinner"></div>
              </div>
            } @else if (auditLogs.length === 0) {
              <div class="empty-state">
                <mat-icon>history</mat-icon>
                <span>No hay historial de cambios</span>
              </div>
            } @else {
              <div class="table-container">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Tipo</th>
                      <th>Descripcion</th>
                      <th>Motivo</th>
                      <th>Realizado por</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (log of auditLogs; track log.id) {
                      <tr>
                        <td>{{ log.createdAt | date:'short' }}</td>
                        <td>
                          <span class="badge" [class]="getEventBadgeClass(log.eventType)">
                            {{ getEventTypeLabel(log.eventType) }}
                          </span>
                        </td>
                        <td>{{ log.description }}</td>
                        <td>{{ log.reason || '-' }}</td>
                        <td>{{ log.performedByEmail || 'Sistema' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <div class="card-footer">
                <span class="pagination-info">
                  {{ (auditPage - 1) * auditPageSize + 1 }} - {{ Math.min(auditPage * auditPageSize, auditTotalCount) }} de {{ auditTotalCount }}
                </span>
                <div class="pagination">
                  <button class="btn-icon" [disabled]="auditPage === 1" (click)="goToAuditPage(auditPage - 1)">
                    <mat-icon>chevron_left</mat-icon>
                  </button>
                  <span class="page-num">{{ auditPage }}</span>
                  <button class="btn-icon" [disabled]="auditPage >= auditTotalPages" (click)="goToAuditPage(auditPage + 1)">
                    <mat-icon>chevron_right</mat-icon>
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>

    <!-- Toast Notification -->
    @if (toastMessage) {
      <div class="toast" [class.toast-error]="toastError">
        {{ toastMessage }}
      </div>
    }
  `,
  styles: [`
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
export class TenantDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private tenantService = inject(TenantService);
  private planService = inject(PlanService);

  Math = Math;

  tenantId = '';
  tenant: TenantDetail | null = null;
  plans: PlanSummary[] = [];
  planOptions: SelectOption[] = [];
  loading = true;

  statusOptions: SelectOption[] = [
    { value: 'Active', label: 'Activo' },
    { value: 'Inactive', label: 'Inactivo' },
    { value: 'Unpaid', label: 'Impago' },
    { value: 'Suspended', label: 'Suspendido' }
  ];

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

  // Toast
  toastMessage = '';
  toastError = false;

  get auditTotalPages(): number {
    return Math.ceil(this.auditTotalCount / this.auditPageSize);
  }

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
          if (response.data.admin) {
            this.adminEmail = response.data.admin.email;
            this.adminFirstName = response.data.admin.firstName;
            this.adminLastName = response.data.admin.lastName;
          }
        }
      },
      error: () => {
        this.loading = false;
        this.showToast('Error al cargar la veterinaria', true);
      }
    });
  }

  loadPlans(): void {
    this.planService.getPlans(true).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.plans = response.data;
          this.planOptions = this.plans.map(p => ({
            value: p.id,
            label: `${p.name} - $${p.price.toLocaleString('es-AR')}`
          }));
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

  goToAuditPage(page: number): void {
    if (page >= 1 && page <= this.auditTotalPages) {
      this.auditPage = page;
      this.loadAuditLog();
    }
  }

  changeStatus(): void {
    if (!this.newStatus || this.newStatus === this.tenant?.status) return;

    this.tenantService.updateTenantStatus(this.tenantId, {
      status: this.newStatus,
      reason: this.statusReason || undefined
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.showToast('Estado actualizado');
          this.statusReason = '';
          this.loadTenant();
          this.loadAuditLog();
        } else {
          this.showToast(response.message || 'Error', true);
        }
      },
      error: (err) => {
        this.showToast(err.error?.message || 'Error', true);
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
          this.showToast('Plan actualizado');
          this.planReason = '';
          this.loadTenant();
          this.loadAuditLog();
        } else {
          this.showToast(response.message || 'Error', true);
        }
      },
      error: (err) => {
        this.showToast(err.error?.message || 'Error', true);
      }
    });
  }

  changeAdmin(): void {
    if (!this.adminEmail || !this.adminFirstName || !this.adminLastName) {
      this.showToast('Complete todos los campos del admin', true);
      return;
    }

    this.tenantService.changeTenantAdmin(this.tenantId, {
      email: this.adminEmail,
      firstName: this.adminFirstName,
      lastName: this.adminLastName
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.showToast('Admin actualizado');
          this.loadTenant();
          this.loadAuditLog();
        } else {
          this.showToast(response.message || 'Error', true);
        }
      },
      error: (err) => {
        this.showToast(err.error?.message || 'Error', true);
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
          this.showToast('Contrasena reseteada');
          this.newPassword = '';
          this.loadAuditLog();
        } else {
          this.showToast(response.message || 'Error', true);
        }
      },
      error: (err) => {
        this.showToast(err.error?.message || 'Error', true);
      }
    });
  }

  resendAdminInvitation(): void {
    if (!this.tenant?.pendingAdmin?.invitationId) return;

    this.tenantService.resendAdminInvitation(this.tenantId, this.tenant.pendingAdmin.invitationId).subscribe({
      next: (response) => {
        if (response.success) {
          this.showToast('Invitacion reenviada');
          this.loadTenant();
        } else {
          this.showToast(response.message || 'Error', true);
        }
      },
      error: (err) => {
        this.showToast(err.error?.message || 'Error al reenviar invitacion', true);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/spradmin/veterinarias']);
  }

  getStatusLabel(status: TenantStatus | undefined): string {
    if (!status) return '';
    switch (status) {
      case TenantStatus.Active: return 'Activo';
      case TenantStatus.Inactive: return 'Inactivo';
      case TenantStatus.Unpaid: return 'Impago';
      case TenantStatus.Suspended: return 'Suspendido';
      case TenantStatus.PendingRegistration: return 'Pendiente Registro';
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
      case 'RegistrationConfirmed': return 'Registro';
      default: return eventType;
    }
  }

  getEventBadgeClass(eventType: string): string {
    switch (eventType) {
      case 'Created': return 'badge-success';
      case 'StatusChange': return 'badge-warning';
      case 'PlanChange': return 'badge-info';
      case 'DataUpdate': return 'badge-primary';
      default: return 'badge-secondary';
    }
  }

  showToast(message: string, error = false): void {
    this.toastMessage = message;
    this.toastError = error;
    setTimeout(() => {
      this.toastMessage = '';
    }, 3000);
  }
}
