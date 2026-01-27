import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PlanService } from '../../../core/services';
import { PlanSummary } from '../../../core/models';
import { ToastService } from '../../../shared/services';
import { CurrencyArPipe } from '../../../shared/pipes';
import {
  UiCardComponent,
  UiSpinnerComponent,
  UiBadgeComponent,
  UiEmptyStateComponent,
  UiModalComponent,
  UiButtonComponent,
  UiIconButtonComponent,
  UiSelectComponent,
  SelectOption
} from '../../../shared/components';

@Component({
  selector: 'app-plans-list',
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
    UiEmptyStateComponent,
    UiModalComponent,
    UiButtonComponent,
    UiIconButtonComponent,
    UiSelectComponent
  ],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <h1>Planes</h1>
          <p class="page-subtitle">Gestiona los planes de suscripcion</p>
        </div>
        <div class="page-actions">
          <ui-button variant="outline" icon="add" (clicked)="openCreateModal()">
            Nuevo Plan
          </ui-button>
        </div>
      </div>

      <ui-card>
        <div card-header class="header-content">
          <h4>Lista de Planes</h4>
          <span class="header-count">{{ plans.length }} planes</span>
        </div>

        @if (loading) {
          <div class="loading-state">
            <ui-spinner size="lg"></ui-spinner>
          </div>
        } @else {
          <div class="list-content">
            @for (p of plans; track p.id) {
              <div class="list-item">
                <div class="item-main">
                  <div class="item-avatar" [class.avatar-muted]="!p.isActive">
                    <mat-icon>{{ getPlanIcon(p.name) }}</mat-icon>
                  </div>
                  <div class="item-info">
                    <a class="item-title clickable" (click)="goToPlan(p.id)">{{ p.name }}</a>
                    <span class="item-sub">
                      {{ p.maxUsers === 0 ? 'Usuarios ilimitados' : p.maxUsers + ' usuarios' }} ·
                      {{ p.maxClients === null || p.maxClients === 0 ? 'Clientes ilimitados' : p.maxClients + ' clientes' }} ·
                      {{ p.activeSubscriptions }} suscripciones
                    </span>
                  </div>
                </div>
                <div class="item-meta">
                  <span class="price-tag">
                    {{ p.price | currencyAr }}
                    <small>/{{ p.billingPeriod === 'monthly' || p.billingPeriod === 'Month' ? 'mes' : 'año' }}</small>
                  </span>
                  <ui-badge [variant]="p.isActive ? 'active' : 'inactive'">
                    {{ p.isActive ? 'Activo' : 'Inactivo' }}
                  </ui-badge>
                  <ui-icon-button
                    icon="edit"
                    variant="ghost"
                    tooltip="Editar"
                    (clicked)="openEditModal(p)">
                  </ui-icon-button>
                </div>
              </div>
            } @empty {
              <ui-empty-state
                icon="payments"
                title="No hay planes creados"
                description="Crea tu primer plan para comenzar"
                actionLabel="Crear primer plan"
                actionIcon="add"
                (action)="openCreateModal()">
              </ui-empty-state>
            }
          </div>
        }
      </ui-card>
    </div>

    <!-- Plan Form Modal -->
    <ui-modal
      [isOpen]="showFormModal"
      [title]="editingPlan ? 'Editar Plan' : 'Nuevo Plan'"
      size="md"
      (closed)="closeFormModal()">
      <form [formGroup]="planForm" class="modal-form">
        <div class="form-group">
          <label class="form-label">Nombre del Plan *</label>
          <input
            type="text"
            class="form-input"
            formControlName="name"
            placeholder="Ej: Professional">
          @if (planForm.get('name')?.touched && planForm.get('name')?.errors?.['required']) {
            <span class="form-error">El nombre es requerido</span>
          }
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Precio *</label>
            <input
              type="number"
              class="form-input"
              formControlName="price"
              placeholder="0.00"
              min="0"
              step="0.01">
          </div>
          <div class="form-group">
            <label class="form-label">Periodo de Facturacion *</label>
            <ui-select
              [options]="billingPeriodOptions"
              formControlName="billingPeriod"
              placeholder="Seleccionar periodo...">
            </ui-select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Max. Usuarios</label>
            <input
              type="number"
              class="form-input"
              formControlName="maxUsers"
              placeholder="10"
              min="0">
            <span class="form-hint">0 = ilimitados</span>
          </div>
          <div class="form-group">
            <label class="form-label">Max. Clientes</label>
            <input
              type="number"
              class="form-input"
              formControlName="maxClients"
              placeholder="100"
              min="0">
            <span class="form-hint">0 = ilimitados</span>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Descripcion</label>
          <textarea
            class="form-input"
            formControlName="description"
            rows="3"
            placeholder="Descripcion del plan..."></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Caracteristicas</label>
          <textarea
            class="form-input"
            formControlName="features"
            rows="4"
            placeholder="Una caracteristica por linea..."></textarea>
          <span class="form-hint">Escribe cada caracteristica en una linea separada</span>
        </div>

        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" formControlName="isActive">
            <span>Plan Activo</span>
          </label>
        </div>
      </form>
      <div modal-footer class="modal-actions">
        <ui-button variant="secondary" (clicked)="closeFormModal()">Cancelar</ui-button>
        <ui-button
          variant="primary"
          [loading]="processing"
          [disabled]="!planForm.valid"
          (clicked)="savePlan()">
          {{ editingPlan ? 'Guardar Cambios' : 'Crear Plan' }}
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

    .header-count {
      font-size: 0.8125rem;
      color: var(--text-muted);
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

    .item-avatar {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%);
      color: white;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .item-avatar.avatar-muted {
      background: linear-gradient(135deg, #94a3b8 0%, #cbd5e1 100%);
    }

    .item-info {
      min-width: 0;
      flex: 1;
    }

    .item-title {
      display: block;
      font-size: 0.9375rem;
      font-weight: 600;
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

    .price-tag {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-dark);
      min-width: 80px;
      text-align: right;

      small {
        font-size: 0.6875rem;
        font-weight: 400;
        color: var(--text-muted);
      }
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
      resize: vertical;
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

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      cursor: pointer;

      input {
        width: 18px;
        height: 18px;
        accent-color: var(--primary);
      }

      span {
        font-size: 0.875rem;
        color: var(--text-default);
      }
    }

    .modal-actions {
      display: flex;
      gap: var(--space-3);
      justify-content: flex-end;
    }

    /* Mobile Responsive */
    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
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
        max-width: 100px;
      }

      .item-sub {
        font-size: 0.6875rem;
        max-width: 100px;
      }

      .item-meta {
        gap: var(--space-2);
      }

      .price-tag {
        font-size: 0.875rem;
        min-width: 60px;

        small {
          font-size: 0.625rem;
        }
      }
    }

    @media (max-width: 480px) {
      .item-main {
        gap: var(--space-2);
      }

      .item-title {
        max-width: 80px;
      }

      .item-sub {
        display: none;
      }

      .price-tag {
        font-size: 0.8125rem;
        min-width: 55px;
      }
    }
  `]
})
export class PlansListComponent implements OnInit {
  private planService = inject(PlanService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  plans: PlanSummary[] = [];
  loading = true;

  showFormModal = false;
  editingPlan: PlanSummary | null = null;
  processing = false;

  billingPeriodOptions: SelectOption[] = [
    { value: 'monthly', label: 'Mensual' },
    { value: 'yearly', label: 'Anual' }
  ];

  planForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    billingPeriod: ['monthly', Validators.required],
    maxUsers: [10, [Validators.required, Validators.min(0)]],
    maxClients: [100, [Validators.min(0)]],
    description: [''],
    features: [''],
    isActive: [true]
  });

  ngOnInit(): void {
    this.loadPlans();
  }

  loadPlans(): void {
    this.loading = true;
    this.planService.getPlans().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.plans = response.data;
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getPlanIcon(name: string): string {
    const lower = name.toLowerCase();
    if (lower.includes('basic') || lower.includes('basico')) return 'star_border';
    if (lower.includes('pro') || lower.includes('professional')) return 'star_half';
    if (lower.includes('enterprise') || lower.includes('empresa')) return 'star';
    if (lower.includes('free') || lower.includes('gratis')) return 'card_giftcard';
    return 'workspace_premium';
  }

  goToPlan(id: string): void {
    this.router.navigate(['/spradmin/plans', id]);
  }

  openCreateModal(): void {
    this.editingPlan = null;
    this.planForm.reset({
      name: '',
      price: 0,
      billingPeriod: 'monthly',
      maxUsers: 10,
      maxClients: 100,
      description: '',
      features: '',
      isActive: true
    });
    this.showFormModal = true;
  }

  openEditModal(plan: PlanSummary): void {
    this.editingPlan = plan;
    this.planForm.patchValue({
      name: plan.name,
      price: plan.price,
      billingPeriod: plan.billingPeriod,
      maxUsers: plan.maxUsers,
      maxClients: plan.maxClients || 0,
      description: '',
      features: '',
      isActive: plan.isActive
    });
    this.showFormModal = true;
  }

  closeFormModal(): void {
    this.showFormModal = false;
    this.editingPlan = null;
  }

  savePlan(): void {
    if (!this.planForm.valid) return;

    const formValue = this.planForm.value;
    const featuresStr = formValue.features ? formValue.features.split('\n').filter((f: string) => f.trim()).join(', ') : '';
    const planData: any = {
      name: formValue.name,
      price: formValue.price,
      currency: 'ARS',
      billingPeriod: formValue.billingPeriod,
      maxUsers: formValue.maxUsers,
      maxClients: formValue.maxClients || null,
      description: formValue.description,
      features: featuresStr,
      sortOrder: 0,
      isActive: formValue.isActive
    };

    this.processing = true;

    if (this.editingPlan) {
      this.planService.updatePlan(this.editingPlan.id, planData).subscribe({
        next: (response) => {
          this.processing = false;
          if (response.success) {
            this.toastService.success('Plan actualizado');
            this.closeFormModal();
            this.loadPlans();
          } else {
            this.toastService.error(response.message || 'Error al actualizar');
          }
        },
        error: () => {
          this.processing = false;
          this.toastService.error('Error al actualizar plan');
        }
      });
    } else {
      this.planService.createPlan(planData).subscribe({
        next: (response) => {
          this.processing = false;
          if (response.success) {
            this.toastService.success('Plan creado');
            this.closeFormModal();
            this.loadPlans();
          } else {
            this.toastService.error(response.message || 'Error al crear');
          }
        },
        error: () => {
          this.processing = false;
          this.toastService.error('Error al crear plan');
        }
      });
    }
  }
}
