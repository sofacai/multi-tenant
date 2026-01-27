import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { DashboardService } from '../../../core/services';
import { AdminDashboard } from '../../../core/models';
import {
  UiCardComponent,
  UiStatCardComponent,
  UiSpinnerComponent,
  UiBadgeComponent,
  BadgeVariant,
  UiAvatarComponent,
  UiEmptyStateComponent
} from '../../../shared/components';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    RouterLink,
    BaseChartDirective,
    UiCardComponent,
    UiStatCardComponent,
    UiSpinnerComponent,
    UiBadgeComponent,
    UiAvatarComponent,
    UiEmptyStateComponent
  ],
  template: `
    <div class="page animate-in">
      @if (loading) {
        <div class="loading-state">
          <ui-spinner size="lg" text="Cargando dashboard..."></ui-spinner>
        </div>
      } @else if (data) {
        <!-- Header -->
        <div class="page-header">
          <h1>Dashboard</h1>
          <p class="page-subtitle">Bienvenido de vuelta. Aqui tienes un resumen de tu plataforma.</p>
        </div>

        <!-- Stats Grid -->
        <div class="stats-row">
          <ui-stat-card
            label="Total Tenants"
            [value]="data.stats.totalTenants"
            icon="apartment"
            color="primary">
          </ui-stat-card>

          <ui-stat-card
            label="Activos"
            [value]="data.stats.activeTenants"
            icon="check_circle"
            color="success"
            [trend]="getGrowthRate()"
            trendLabel="vs mes anterior">
          </ui-stat-card>

          <ui-stat-card
            label="Suspendidos"
            [value]="data.stats.suspendedTenants"
            icon="pause_circle"
            color="warning">
          </ui-stat-card>

          <ui-stat-card
            label="Usuarios"
            [value]="data.stats.totalUsers"
            icon="group"
            color="info">
          </ui-stat-card>
        </div>

        <!-- Revenue Row -->
        <div class="revenue-row">
          <div class="revenue-card">
            <div class="revenue-main">
              <mat-icon>payments</mat-icon>
              <div>
                <span class="revenue-label">Ingresos Mensuales</span>
                <div class="revenue-value">\${{ data.stats.monthlyRevenue | number:'1.0-0' }}</div>
              </div>
            </div>
          </div>

          <ui-stat-card
            label="Cobrado este mes"
            [value]="'$' + (data.stats.paidAmountThisMonth | number:'1.0-0')"
            [subtitle]="data.stats.paidThisMonth + ' pagos'"
            icon="check"
            color="success">
          </ui-stat-card>

          <ui-stat-card
            label="Pendiente"
            [value]="'$' + (data.stats.pendingAmount | number:'1.0-0')"
            [subtitle]="data.stats.pendingInvoices + ' facturas'"
            icon="schedule"
            [color]="data.stats.pendingAmount > 0 ? 'warning' : 'primary'">
          </ui-stat-card>
        </div>

        <!-- Charts -->
        <div class="charts-row">
          <ui-card title="Ingresos Mensuales">
            <div class="chart-container">
              <canvas baseChart
                [data]="revenueChartData"
                [options]="revenueChartOptions"
                [type]="'bar'">
              </canvas>
            </div>
          </ui-card>

          <ui-card title="Distribucion por Plan">
            <div class="chart-container">
              <canvas baseChart
                [data]="planChartData"
                [options]="planChartOptions"
                [type]="'doughnut'">
              </canvas>
            </div>
          </ui-card>
        </div>

        <!-- Tables Row -->
        <div class="tables-row">
          <ui-card>
            <div card-header class="card-header-flex">
              <h4>Tenants Recientes</h4>
              <a routerLink="/spradmin/tenants" class="view-link">Ver todos</a>
            </div>
            <div class="list-content" [class.no-padding]="true">
              @for (t of data.recentTenants; track t.id) {
                <div class="list-item">
                  <div class="item-main">
                    <ui-avatar [name]="t.name" size="sm"></ui-avatar>
                    <div class="item-info">
                      <span class="item-title">{{ t.name }}</span>
                      <span class="item-sub">{{ t.userCount }} usuarios</span>
                    </div>
                  </div>
                  <div class="item-badges">
                    <ui-badge variant="primary">{{ t.planName }}</ui-badge>
                    <ui-badge [variant]="getTenantStatusVariant(t.status)">{{ t.status }}</ui-badge>
                  </div>
                </div>
              } @empty {
                <ui-empty-state
                  icon="inbox"
                  title="Sin tenants recientes"
                  description="No hay tenants registrados recientemente">
                </ui-empty-state>
              }
            </div>
          </ui-card>

          <ui-card title="Suscripciones por Plan">
            <div class="list-content" [class.no-padding]="true">
              @for (p of data.subscriptionsByPlan; track p.planName) {
                <div class="list-item">
                  <div class="item-main">
                    <div class="item-dot" [style.background]="getPlanColor(p.planName)"></div>
                    <div class="item-info">
                      <span class="item-title">{{ p.planName }}</span>
                      <span class="item-sub">{{ p.count }} suscripciones</span>
                    </div>
                  </div>
                  <div class="item-value">\${{ p.revenue | number:'1.0-0' }}</div>
                </div>
              } @empty {
                <ui-empty-state
                  icon="inbox"
                  title="Sin suscripciones activas"
                  description="No hay suscripciones registradas">
                </ui-empty-state>
              }
            </div>
          </ui-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .loading-state {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--space-4);
      margin-bottom: var(--space-5);
    }

    .revenue-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: var(--space-4);
      margin-bottom: var(--space-5);
    }

    .revenue-card {
      background: linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%);
      border-radius: var(--radius-lg);
      padding: var(--space-5);
      display: flex;
      align-items: center;
    }

    .revenue-main {
      display: flex;
      align-items: center;
      gap: var(--space-4);

      mat-icon {
        font-size: 36px;
        width: 36px;
        height: 36px;
        color: rgba(255,255,255,0.9);
      }
    }

    .revenue-label {
      display: block;
      font-size: 0.75rem;
      color: rgba(255,255,255,0.75);
      margin-bottom: var(--space-1);
    }

    .revenue-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: white;
      line-height: 1;
    }

    .charts-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-4);
      margin-bottom: var(--space-5);
    }

    .chart-container {
      width: 100%;
      min-width: 0;
      height: 280px;
    }

    .tables-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-4);
    }

    .card-header-flex {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .view-link {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--primary);
      text-decoration: none;
    }

    .view-link:hover {
      text-decoration: underline;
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
      gap: var(--space-3);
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

    .item-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .item-info {
      min-width: 0;
      flex: 1;
    }

    .item-title {
      display: block;
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-dark);
      line-height: 1.3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item-sub {
      display: block;
      font-size: 0.6875rem;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item-badges {
      display: flex;
      gap: var(--space-2);
      flex-shrink: 0;
    }

    .item-value {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--success);
      flex-shrink: 0;
      white-space: nowrap;
    }

    @media (max-width: 1400px) {
      .charts-row, .tables-row {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 1100px) {
      .stats-row {
        grid-template-columns: repeat(2, 1fr);
      }
      .revenue-row {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 768px) {
      .stats-row {
        grid-template-columns: repeat(2, 1fr);
        gap: var(--space-3);
      }

      .revenue-card {
        padding: var(--space-4);
      }

      .revenue-value {
        font-size: 1.5rem;
      }

      .list-item {
        padding: var(--space-2) var(--space-3);
        gap: var(--space-2);
      }

      .item-main {
        gap: var(--space-2);
      }

      .item-badges {
        flex-direction: column;
        gap: var(--space-1);
        align-items: flex-end;
      }

      .item-title {
        font-size: 0.75rem;
        max-width: 100px;
      }

      .item-sub {
        font-size: 0.625rem;
        max-width: 100px;
      }

      .item-value {
        font-size: 0.8125rem;
      }

      .chart-container {
        height: 220px;
      }
    }

    @media (max-width: 480px) {
      .stats-row {
        gap: var(--space-2);
      }

      .item-title {
        max-width: 80px;
      }

      .item-sub {
        max-width: 80px;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  data: AdminDashboard | null = null;
  loading = true;

  revenueChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: 'rgba(91, 107, 255, 0.85)',
      borderRadius: 6,
      borderSkipped: false,
    }]
  };

  revenueChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#14142b',
        padding: 12,
        cornerRadius: 8,
        titleFont: { size: 13 },
        bodyFont: { size: 13 },
        callbacks: {
          label: (ctx) => `$${(ctx.parsed.y ?? 0).toLocaleString()}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#8492a6', font: { size: 11 } }
      },
      y: {
        beginAtZero: true,
        grid: { color: '#f3f4f6' },
        ticks: {
          color: '#8492a6',
          font: { size: 11 },
          callback: (v) => `$${v.toLocaleString()}`
        }
      }
    }
  };

  planChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: ['#5b6bff', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  planChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          font: { size: 12 }
        }
      },
      tooltip: {
        backgroundColor: '#14142b',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const total = ctx.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const pct = ((ctx.parsed / total) * 100).toFixed(1);
            return `${ctx.label}: ${ctx.parsed} (${pct}%)`;
          }
        }
      }
    }
  };

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.dashboardService.getAdminDashboard().subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success && res.data) {
          this.data = res.data;
          this.updateCharts();
        }
      },
      error: () => this.loading = false
    });
  }

  updateCharts(): void {
    if (!this.data) return;

    if (this.data.monthlyRevenue?.length) {
      this.revenueChartData = {
        ...this.revenueChartData,
        labels: this.data.monthlyRevenue.map(r => r.month),
        datasets: [{
          ...this.revenueChartData.datasets[0],
          data: this.data.monthlyRevenue.map(r => r.revenue)
        }]
      };
    }

    if (this.data.subscriptionsByPlan?.length) {
      this.planChartData = {
        ...this.planChartData,
        labels: this.data.subscriptionsByPlan.map(s => s.planName),
        datasets: [{
          ...this.planChartData.datasets[0],
          data: this.data.subscriptionsByPlan.map(s => s.count)
        }]
      };
    }
  }

  getGrowthRate(): number {
    if (!this.data) return 0;
    const last = this.data.stats.newTenantsLastMonth;
    const curr = this.data.stats.newTenantsThisMonth;
    if (last === 0) return curr > 0 ? 100 : 0;
    return Math.round(((curr - last) / last) * 100);
  }

  getPlanColor(planName: string): string {
    const colors: Record<string, string> = {
      'Free': '#64748b',
      'Starter': '#3b82f6',
      'Professional': '#5b6bff',
      'Enterprise': '#8b5cf6',
      'Basic': '#10b981',
      'Pro': '#f59e0b'
    };
    return colors[planName] || '#5b6bff';
  }

  getTenantStatusVariant(status: string): BadgeVariant {
    const variants: Record<string, BadgeVariant> = {
      'Active': 'active',
      'Inactive': 'inactive',
      'Suspended': 'suspended',
      'Unpaid': 'danger'
    };
    return variants[status] || 'secondary';
  }
}
