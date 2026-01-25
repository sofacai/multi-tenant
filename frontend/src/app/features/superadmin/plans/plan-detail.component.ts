import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PlanService } from '../../../core/services';
import { PlanDetail } from '../../../core/models';
import { CurrencyArPipe } from '../../../shared/pipes';
import {
  UiCardComponent,
  UiSpinnerComponent,
  UiBadgeComponent,
  UiStatCardComponent,
  UiButtonComponent
} from '../../../shared/components';

@Component({
  selector: 'app-plan-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    CurrencyArPipe,
    UiCardComponent,
    UiSpinnerComponent,
    UiBadgeComponent,
    UiStatCardComponent,
    UiButtonComponent
  ],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <div class="back-row">
            <button class="btn-icon" (click)="goBack()">
              <mat-icon>arrow_back</mat-icon>
            </button>
            <h1>{{ plan?.name }}</h1>
            @if (plan) {
              <ui-badge [variant]="plan.isActive ? 'active' : 'inactive'">
                {{ plan.isActive ? 'Activo' : 'Inactivo' }}
              </ui-badge>
            }
          </div>
          <p class="page-subtitle">Detalle y estadisticas del plan</p>
        </div>
      </div>

      @if (loading) {
        <div class="loading-state">
          <ui-spinner size="lg"></ui-spinner>
        </div>
      } @else if (plan) {
        <!-- Stats Row -->
        <div class="stats-row">
          <ui-stat-card
            label="Total Tenants"
            [value]="plan.statistics.totalTenants"
            icon="business"
            color="primary">
          </ui-stat-card>
          <ui-stat-card
            label="Activos"
            [value]="plan.statistics.activeTenants"
            icon="check_circle"
            color="success">
          </ui-stat-card>
          <ui-stat-card
            label="Pendientes"
            [value]="plan.statistics.pendingTenants"
            icon="hourglass_empty"
            color="warning">
          </ui-stat-card>
          <ui-stat-card
            label="Suspendidos"
            [value]="plan.statistics.suspendedTenants + plan.statistics.inactiveTenants"
            icon="pause_circle"
            color="danger">
          </ui-stat-card>
        </div>

        <div class="content-grid">
          <!-- Plan Info -->
          <ui-card>
            <div card-header class="header-content">
              <h4>Informacion del Plan</h4>
            </div>
            <div class="info-content">
              <div class="info-row">
                <span class="info-label">Precio</span>
                <span class="info-value price">{{ plan.price | currencyAr }}/{{ plan.billingPeriod === 'monthly' ? 'mes' : 'año' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Max. Usuarios</span>
                <span class="info-value">{{ plan.maxUsers === 0 ? 'Ilimitados' : plan.maxUsers }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Max. Clientes</span>
                <span class="info-value">{{ plan.maxClients === null || plan.maxClients === 0 ? 'Ilimitados' : plan.maxClients }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Moneda</span>
                <span class="info-value">{{ plan.currency }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Creado</span>
                <span class="info-value">{{ plan.createdAt | date:'dd/MM/yyyy' }}</span>
              </div>
              @if (plan.description) {
                <div class="info-row full-width">
                  <span class="info-label">Descripcion</span>
                  <span class="info-value">{{ plan.description }}</span>
                </div>
              }
              @if (plan.features) {
                <div class="info-row full-width">
                  <span class="info-label">Caracteristicas</span>
                  <div class="features-list">
                    @for (feature of parseFeatures(plan.features); track feature) {
                      <span class="feature-item">
                        <mat-icon>check</mat-icon>
                        {{ feature }}
                      </span>
                    }
                  </div>
                </div>
              }
            </div>
          </ui-card>

          <!-- Monthly Growth Chart -->
          <ui-card>
            <div card-header class="header-content">
              <h4>Crecimiento Mensual</h4>
              <span class="header-sub">Ultimos 6 meses</span>
            </div>
            <div class="chart-content">
              <div class="chart-bars">
                @for (month of plan.statistics.monthlyGrowth; track month.month + month.year) {
                  <div class="chart-bar-container">
                    <div class="chart-bar-wrapper">
                      <div
                        class="chart-bar"
                        [style.height.%]="getBarHeight(month.newTenants)">
                        @if (month.newTenants > 0) {
                          <span class="bar-value">{{ month.newTenants }}</span>
                        }
                      </div>
                    </div>
                    <span class="chart-label">{{ month.month }}</span>
                  </div>
                }
              </div>
              <div class="chart-summary">
                <div class="summary-item">
                  <span class="summary-value">{{ getTotalNewTenants() }}</span>
                  <span class="summary-label">nuevos en 6 meses</span>
                </div>
                <div class="summary-item">
                  <span class="summary-value">{{ getAveragePerMonth() }}</span>
                  <span class="summary-label">promedio mensual</span>
                </div>
              </div>
            </div>
          </ui-card>
        </div>

        <!-- Tenants using this plan -->
        <ui-card>
          <div card-header class="header-content">
            <h4>Tenants con este Plan</h4>
            <ui-button variant="outline" size="sm" (clicked)="viewTenants()">
              Ver todos
            </ui-button>
          </div>
          <div class="tenants-info">
            <p>
              Este plan tiene <strong>{{ plan.statistics.totalTenants }}</strong> tenants asociados:
              <span class="status-breakdown">
                {{ plan.statistics.activeTenants }} activos,
                {{ plan.statistics.pendingTenants }} pendientes,
                {{ plan.statistics.inactiveTenants }} inactivos,
                {{ plan.statistics.suspendedTenants }} suspendidos
              </span>
            </p>
          </div>
        </ui-card>
      }
    </div>
  `,
  styles: [`
    .back-row {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .btn-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border: none;
      border-radius: var(--radius-md);
      background: var(--bg-input);
      color: var(--text-muted);
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .btn-icon:hover {
      background: var(--bg-hover);
      color: var(--text-dark);
    }

    .loading-state {
      display: flex;
      justify-content: center;
      padding: var(--space-8);
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--space-4);
      margin-bottom: var(--space-5);
    }

    @media (max-width: 1024px) {
      .stats-row {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 640px) {
      .stats-row {
        grid-template-columns: 1fr;
      }
    }

    .content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-5);
      margin-bottom: var(--space-5);
    }

    @media (max-width: 1024px) {
      .content-grid {
        grid-template-columns: 1fr;
      }
    }

    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .header-sub {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .info-content {
      padding: var(--space-4);
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: var(--space-3) 0;
      border-bottom: 1px solid var(--border-light);
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .info-row.full-width {
      flex-direction: column;
      gap: var(--space-2);
    }

    .info-label {
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    .info-value {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-dark);
    }

    .info-value.price {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--primary);
    }

    .features-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: 0.875rem;
      color: var(--text-default);

      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
        color: var(--success);
      }
    }

    .chart-content {
      padding: var(--space-4);
    }

    .chart-bars {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      height: 160px;
      gap: var(--space-2);
      padding-bottom: var(--space-2);
    }

    .chart-bar-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2);
    }

    .chart-bar-wrapper {
      width: 100%;
      height: 140px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }

    .chart-bar {
      width: 80%;
      max-width: 40px;
      min-height: 4px;
      background: linear-gradient(180deg, var(--primary) 0%, #8b5cf6 100%);
      border-radius: var(--radius-sm) var(--radius-sm) 0 0;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      transition: height 0.3s ease;
    }

    .bar-value {
      font-size: 0.6875rem;
      font-weight: 600;
      color: white;
      padding-top: 4px;
    }

    .chart-label {
      font-size: 0.6875rem;
      color: var(--text-muted);
      text-transform: uppercase;
    }

    .chart-summary {
      display: flex;
      justify-content: center;
      gap: var(--space-6);
      margin-top: var(--space-4);
      padding-top: var(--space-4);
      border-top: 1px solid var(--border-light);
    }

    .summary-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }

    .summary-value {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-dark);
    }

    .summary-label {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .tenants-info {
      padding: var(--space-4);

      p {
        font-size: 0.875rem;
        color: var(--text-default);
        margin: 0;
      }

      strong {
        color: var(--text-dark);
      }

      .status-breakdown {
        color: var(--text-muted);
      }
    }
  `]
})
export class PlanDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private planService = inject(PlanService);

  plan: PlanDetail | null = null;
  loading = true;
  private maxNewTenants = 1;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadPlan(id);
    }
  }

  loadPlan(id: string): void {
    this.loading = true;
    this.planService.getPlanDetail(id).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.plan = response.data;
          this.maxNewTenants = Math.max(
            1,
            ...this.plan.statistics.monthlyGrowth.map(m => m.newTenants)
          );
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/spradmin/plans']);
  }

  viewTenants(): void {
    // Navigate to tenants filtered by this plan (if filter is implemented)
    this.router.navigate(['/spradmin/tenants']);
  }

  parseFeatures(features: string): string[] {
    try {
      const parsed = JSON.parse(features);
      return Array.isArray(parsed) ? parsed : features.split(',').map(f => f.trim());
    } catch {
      return features.split(',').map(f => f.trim()).filter(f => f);
    }
  }

  getBarHeight(value: number): number {
    if (this.maxNewTenants === 0) return 5;
    return Math.max(5, (value / this.maxNewTenants) * 100);
  }

  getTotalNewTenants(): number {
    if (!this.plan) return 0;
    return this.plan.statistics.monthlyGrowth.reduce((sum, m) => sum + m.newTenants, 0);
  }

  getAveragePerMonth(): string {
    const total = this.getTotalNewTenants();
    const avg = total / 6;
    return avg.toFixed(1);
  }
}
