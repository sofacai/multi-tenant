import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { TenantService, PlanService } from '../../../core/services';
import { Tenant, TenantStatus, PlanSummary } from '../../../core/models';
import { ToastService } from '../../../shared/services';
import { CurrencyArPipe } from '../../../shared/pipes';
import {
  UiCardComponent,
  UiSpinnerComponent,
  UiBadgeComponent,
  BadgeVariant,
  UiAvatarComponent,
  UiEmptyStateComponent,
  UiDropdownComponent,
  DropdownItem,
  UiPaginationComponent,
  UiModalComponent,
  UiButtonComponent,
  UiSearchInputComponent,
  UiSelectComponent,
  SelectOption
} from '../../../shared/components';

@Component({
  selector: 'app-tenants-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    CurrencyArPipe,
    UiCardComponent,
    UiSpinnerComponent,
    UiBadgeComponent,
    UiAvatarComponent,
    UiEmptyStateComponent,
    UiDropdownComponent,
    UiPaginationComponent,
    UiModalComponent,
    UiButtonComponent,
    UiSearchInputComponent,
    UiSelectComponent
  ],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <h1>Tenants</h1>
          <p class="page-subtitle">Gestiona los tenants de la plataforma</p>
        </div>
        <div class="page-actions">
          <ui-button variant="outline" icon="add" (clicked)="openCreateModal()">
            Nuevo Tenant
          </ui-button>
        </div>
      </div>

      <ui-card>
        <div card-header class="header-content">
          <h4>Lista de Tenants</h4>
          <div class="header-filters">
            <ui-search-input
              [value]="search"
              placeholder="Buscar..."
              (valueChange)="search = $event"
              (search)="loadTenants()">
            </ui-search-input>
            <ui-select
              [options]="statusOptions"
              [(ngModel)]="statusFilter"
              placeholder="Todos los estados"
              (ngModelChange)="loadTenants()">
            </ui-select>
          </div>
        </div>

        @if (loading) {
          <div class="loading-state">
            <ui-spinner size="lg"></ui-spinner>
          </div>
        } @else {
          <div class="list-content">
            @for (t of tenants; track t.id) {
              <div class="list-item">
                <div class="item-main">
                  <ui-avatar [name]="t.name" size="sm"></ui-avatar>
                  <div class="item-info">
                    <a class="item-title clickable" (click)="goToTenant(t.id)">{{ t.name }}</a>
                    <span class="item-sub">{{ t.slug }} · {{ t.usersCount }} usuarios</span>
                  </div>
                </div>
                <div class="item-meta">
                  <ui-badge variant="primary">{{ t.plan?.name || 'Sin plan' }}</ui-badge>
                  <ui-badge [variant]="getStatusVariant(t.status)">
                    {{ getStatusLabel(t.status) }}
                  </ui-badge>
                  <span class="item-date">{{ t.createdAt | date:'dd/MM/yy' }}</span>
                  <ui-dropdown
                    [items]="getMenuItems(t)"
                    (itemSelected)="onMenuAction($event, t)">
                  </ui-dropdown>
                </div>
              </div>
            } @empty {
              <ui-empty-state
                icon="apartment"
                title="No hay tenants"
                description="Crea tu primer tenant para comenzar"
                actionLabel="Nuevo Tenant"
                actionIcon="add"
                (action)="openCreateModal()">
              </ui-empty-state>
            }
          </div>

          @if (tenants.length > 0) {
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

    <!-- Tenant Form Modal -->
    <ui-modal
      [isOpen]="showFormModal"
      [title]="editingTenant ? 'Editar Tenant' : 'Nuevo Tenant'"
      size="md"
      (closed)="closeFormModal()">
      <form [formGroup]="tenantForm" class="modal-form">
        <div class="form-group">
          <label class="form-label">Nombre *</label>
          <input
            type="text"
            class="form-input"
            formControlName="name"
            placeholder="Nombre del negocio">
          @if (tenantForm.get('name')?.touched && tenantForm.get('name')?.errors?.['required']) {
            <span class="form-error">El nombre es requerido</span>
          }
        </div>

        <div class="form-group">
          <label class="form-label">Slug (URL) *</label>
          <input
            type="text"
            class="form-input"
            formControlName="slug"
            placeholder="mi-negocio">
          <span class="form-hint">Se usa en la URL: /tenant/mi-negocio</span>
        </div>

        <div class="form-group">
          <label class="form-label">Plan *</label>
          <ui-select
            [options]="planOptions"
            formControlName="planId"
            placeholder="Seleccionar plan...">
          </ui-select>
        </div>

        @if (!editingTenant) {
          <div class="form-divider">
            <span>Administrador del Tenant</span>
          </div>

          <div class="form-group">
            <label class="form-label">Email del Admin *</label>
            <input
              type="email"
              class="form-input"
              formControlName="adminEmail"
              placeholder="admin@ejemplo.com">
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Nombre</label>
              <input
                type="text"
                class="form-input"
                formControlName="adminFirstName"
                placeholder="Nombre">
            </div>
            <div class="form-group">
              <label class="form-label">Apellido</label>
              <input
                type="text"
                class="form-input"
                formControlName="adminLastName"
                placeholder="Apellido">
            </div>
          </div>
        }
      </form>
      <div modal-footer class="modal-actions">
        <ui-button variant="secondary" (clicked)="closeFormModal()">Cancelar</ui-button>
        <ui-button
          variant="primary"
          [loading]="processing"
          [disabled]="!tenantForm.valid"
          (clicked)="saveTenant()">
          {{ editingTenant ? 'Guardar Cambios' : 'Crear Tenant' }}
        </ui-button>
      </div>
    </ui-modal>
  `,
  styles: [`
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

    .item-main {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex: 1;
      min-width: 0;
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
      text-decoration: none;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item-title.clickable {
      cursor: pointer;
      transition: color 0.15s ease;
    }

    .item-title.clickable:hover {
      color: var(--primary);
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
      gap: var(--space-3);
      flex-shrink: 0;
    }

    .item-date {
      font-size: 0.75rem;
      color: var(--text-muted);
      white-space: nowrap;
    }

    .modal-form {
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

    .form-error {
      font-size: 0.75rem;
      color: var(--danger);
    }

    .form-hint {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .form-divider {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin: var(--space-2) 0;

      span {
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-muted);
        white-space: nowrap;
      }

      &::before, &::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--border-light);
      }
    }

    .modal-actions {
      display: flex;
      gap: var(--space-3);
      justify-content: flex-end;
    }

    /* Mobile Responsive */
    @media (max-width: 768px) {
      .header-content {
        flex-wrap: wrap;
        gap: var(--space-2);
      }

      .header-content h4 {
        flex: 1;
        min-width: 100px;
      }

      .header-filters {
        display: flex;
        gap: var(--space-2);
        flex: 1;
        justify-content: flex-end;

        ui-search-input {
          width: 120px !important;
          min-width: 100px !important;
        }

        ui-select {
          width: 130px !important;
          min-width: 100px !important;
        }
      }

      .item-date {
        display: none;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .item-title {
        font-size: 0.8125rem;
        max-width: 120px;
      }

      .item-sub {
        font-size: 0.6875rem;
        max-width: 120px;
      }

      .item-meta {
        gap: var(--space-2);
      }
    }

    @media (max-width: 480px) {
      .header-content {
        flex-direction: column;
        align-items: stretch;
      }

      .header-filters {
        justify-content: space-between;

        ui-search-input,
        ui-select {
          flex: 1;
          width: auto !important;
          min-width: 0 !important;
        }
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
    }
  `]
})
export class TenantsListComponent implements OnInit {
  private tenantService = inject(TenantService);
  private planService = inject(PlanService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  tenants: Tenant[] = [];
  plans: PlanSummary[] = [];
  planOptions: SelectOption[] = [];
  loading = true;
  totalCount = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter: TenantStatus | null = null;

  statusOptions: SelectOption[] = [
    { value: null, label: 'Todos' },
    { value: 'Active', label: 'Activo' },
    { value: 'Inactive', label: 'Inactivo' },
    { value: 'Unpaid', label: 'Impago' },
    { value: 'Suspended', label: 'Suspendido' }
  ];

  showFormModal = false;
  editingTenant: Tenant | null = null;
  processing = false;

  tenantForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    slug: ['', Validators.required],
    planId: ['', Validators.required],
    adminEmail: ['', [Validators.required, Validators.email]],
    adminFirstName: [''],
    adminLastName: ['']
  });

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  ngOnInit(): void {
    this.loadPlans();
    this.loadTenants();
  }

  goToPage(newPage: number): void {
    this.page = newPage;
    this.loadTenants();
  }

  loadPlans(): void {
    this.planService.getPlans(true).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.plans = response.data;
          this.planOptions = this.plans.map(p => ({
            value: p.id,
            label: `${p.name} - $${p.price.toLocaleString('es-AR')}/mes`
          }));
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

  getStatusLabel(status: TenantStatus): string {
    switch (status) {
      case TenantStatus.Active: return 'Activo';
      case TenantStatus.Inactive: return 'Inactivo';
      case TenantStatus.Unpaid: return 'Impago';
      case TenantStatus.Suspended: return 'Suspendido';
      case TenantStatus.PendingRegistration: return 'Pendiente Registro';
      default: return String(status);
    }
  }

  getStatusVariant(status: TenantStatus): BadgeVariant {
    switch (status) {
      case TenantStatus.Active: return 'active';
      case TenantStatus.Inactive: return 'warning';
      case TenantStatus.Unpaid: return 'danger';
      case TenantStatus.Suspended: return 'suspended';
      case TenantStatus.PendingRegistration: return 'pending';
      default: return 'secondary';
    }
  }

  getMenuItems(tenant: Tenant): DropdownItem[] {
    const items: DropdownItem[] = [
      { label: 'Ver Detalle', icon: 'visibility', value: 'view' },
      { label: 'Editar', icon: 'edit', value: 'edit' },
      { divider: true, label: '' }
    ];

    if (tenant.status !== 'Active') {
      items.push({ label: 'Activar', icon: 'check_circle', value: 'activate' });
    }
    if (tenant.status !== 'Inactive') {
      items.push({ label: 'Inactivar', icon: 'pause_circle', value: 'inactivate' });
    }
    if (tenant.status !== 'Suspended') {
      items.push({ label: 'Suspender', icon: 'block', value: 'suspend', danger: true });
    }

    return items;
  }

  goToTenant(id: string): void {
    this.router.navigate(['/spradmin/tenants', id]);
  }

  onMenuAction(item: DropdownItem, tenant: Tenant): void {
    switch (item.value) {
      case 'view':
        this.router.navigate(['/spradmin/tenants', tenant.id]);
        break;
      case 'edit':
        this.openEditModal(tenant);
        break;
      case 'activate':
        this.updateStatus(tenant, 'Active');
        break;
      case 'inactivate':
        this.updateStatus(tenant, 'Inactive');
        break;
      case 'suspend':
        this.updateStatus(tenant, 'Suspended');
        break;
    }
  }

  openCreateModal(): void {
    this.editingTenant = null;
    this.tenantForm.reset({
      name: '',
      slug: '',
      planId: '',
      adminEmail: '',
      adminFirstName: '',
      adminLastName: ''
    });
    this.tenantForm.get('adminEmail')?.setValidators([Validators.required, Validators.email]);
    this.tenantForm.get('adminEmail')?.updateValueAndValidity();
    this.showFormModal = true;
  }

  openEditModal(tenant: Tenant): void {
    this.editingTenant = tenant;
    this.tenantForm.patchValue({
      name: tenant.name,
      slug: tenant.slug,
      planId: tenant.plan?.id || ''
    });
    this.tenantForm.get('adminEmail')?.clearValidators();
    this.tenantForm.get('adminEmail')?.updateValueAndValidity();
    this.showFormModal = true;
  }

  closeFormModal(): void {
    this.showFormModal = false;
    this.editingTenant = null;
  }

  saveTenant(): void {
    if (!this.tenantForm.valid) return;

    this.processing = true;
    const formValue = this.tenantForm.value;

    if (this.editingTenant) {
      this.tenantService.updateTenant(this.editingTenant.id, {
        name: formValue.name
      }).subscribe({
        next: (response) => {
          this.processing = false;
          if (response.success) {
            this.toastService.success('Tenant actualizado');
            this.closeFormModal();
            this.loadTenants();
          } else {
            this.toastService.error(response.message || 'Error al actualizar');
          }
        },
        error: (err) => {
          this.processing = false;
          this.toastService.error(err.error?.message || 'Error al actualizar tenant');
        }
      });
    } else {
      this.tenantService.createTenant({
        name: formValue.name,
        slug: formValue.slug,
        planId: formValue.planId,
        adminEmail: formValue.adminEmail,
        adminFirstName: formValue.adminFirstName,
        adminLastName: formValue.adminLastName
      }).subscribe({
        next: (response) => {
          this.processing = false;
          if (response.success) {
            this.toastService.success('Tenant creado');
            this.closeFormModal();
            this.loadTenants();
          } else {
            this.toastService.error(response.message || 'Error al crear');
          }
        },
        error: (err) => {
          this.processing = false;
          this.toastService.error(err.error?.message || 'Error al crear tenant');
        }
      });
    }
  }

  updateStatus(tenant: Tenant, status: string): void {
    this.tenantService.updateTenantStatus(tenant.id, { status: status as TenantStatus })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.toastService.success('Estado actualizado');
            this.loadTenants();
          } else {
            this.toastService.error(response.message || 'Error');
          }
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Error');
        }
      });
  }
}
