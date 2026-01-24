import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { DashboardService } from '../../../core/services';
import { AdminDashboard } from '../../../core/models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    RouterLink,
    BaseChartDirective
  ],
  template: `
    <div class="dashboard">
      <h1>Dashboard</h1>

      @if (loading) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else if (data) {
        <!-- Tenants Stats -->
        <h2 class="section-title">Tenants</h2>
        <div class="stats-grid">
          <mat-card class="stat-card">
            <mat-card-content>
              <mat-icon color="primary">business</mat-icon>
              <div class="stat-info">
                <h3>{{ data.stats.totalTenants }}</h3>
                <p>Total Tenants</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <mat-icon style="color: #4caf50">check_circle</mat-icon>
              <div class="stat-info">
                <h3>{{ data.stats.activeTenants }}</h3>
                <p>Activos</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <mat-icon color="warn">warning</mat-icon>
              <div class="stat-info">
                <h3>{{ data.stats.suspendedTenants }}</h3>
                <p>Suspendidos</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <mat-icon color="primary">people</mat-icon>
              <div class="stat-info">
                <h3>{{ data.stats.totalUsers }}</h3>
                <p>Total Usuarios</p>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Altas (Signups) -->
        <h2 class="section-title">Altas</h2>
        <div class="stats-grid signups">
          <mat-card class="stat-card highlight">
            <mat-card-content>
              <mat-icon style="color: #2196f3">trending_up</mat-icon>
              <div class="stat-info">
                <h3>{{ data.stats.newTenantsThisMonth }}</h3>
                <p>Nuevos este mes</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <mat-icon style="color: #9e9e9e">history</mat-icon>
              <div class="stat-info">
                <h3>{{ data.stats.newTenantsLastMonth }}</h3>
                <p>Mes anterior</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card" [class.positive]="getGrowthRate() > 0" [class.negative]="getGrowthRate() < 0">
            <mat-card-content>
              <mat-icon [style.color]="getGrowthRate() >= 0 ? '#4caf50' : '#f44336'">
                {{ getGrowthRate() >= 0 ? 'arrow_upward' : 'arrow_downward' }}
              </mat-icon>
              <div class="stat-info">
                <h3>{{ getGrowthRate() | number:'1.0-0' }}%</h3>
                <p>Crecimiento</p>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Facturacion ($) -->
        <h2 class="section-title">Facturacion</h2>
        <div class="stats-grid billing">
          <mat-card class="stat-card revenue">
            <mat-card-content>
              <mat-icon style="color: #4caf50">attach_money</mat-icon>
              <div class="stat-info">
                <h3>\${{ data.stats.monthlyRevenue | number:'1.0-0' }}</h3>
                <p>Ingreso Mensual Esperado</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card paid">
            <mat-card-content>
              <mat-icon style="color: #4caf50">paid</mat-icon>
              <div class="stat-info">
                <h3>\${{ data.stats.paidAmountThisMonth | number:'1.0-0' }}</h3>
                <p>Cobrado este mes</p>
                <small>{{ data.stats.paidThisMonth }} pagos</small>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card pending">
            <mat-card-content>
              <mat-icon style="color: #ff9800">schedule</mat-icon>
              <div class="stat-info">
                <h3>\${{ data.stats.pendingAmount | number:'1.0-0' }}</h3>
                <p>Pendiente</p>
                <small>{{ data.stats.pendingInvoices }} facturas</small>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card overdue">
            <mat-card-content>
              <mat-icon style="color: #f44336">error</mat-icon>
              <div class="stat-info">
                <h3>\${{ data.stats.overdueAmount | number:'1.0-0' }}</h3>
                <p>Vencido</p>
                <small>{{ data.stats.overdueInvoices }} facturas</small>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Charts Section -->
        <h2 class="section-title">Graficos</h2>
        <div class="charts-grid">
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Ingresos Mensuales</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <canvas baseChart
                [data]="revenueChartData"
                [options]="revenueChartOptions"
                [type]="'bar'">
              </canvas>
            </mat-card-content>
          </mat-card>

          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Distribucion por Plan</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <canvas baseChart
                [data]="planChartData"
                [options]="planChartOptions"
                [type]="'doughnut'">
              </canvas>
            </mat-card-content>
          </mat-card>
        </div>

        <div class="tables-grid">
          <mat-card>
            <mat-card-header>
              <mat-card-title>Tenants Recientes</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <table mat-table [dataSource]="data.recentTenants" class="full-width">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Nombre</th>
                  <td mat-cell *matCellDef="let t">{{ t.name }}</td>
                </ng-container>
                <ng-container matColumnDef="plan">
                  <th mat-header-cell *matHeaderCellDef>Plan</th>
                  <td mat-cell *matCellDef="let t">{{ t.planName }}</td>
                </ng-container>
                <ng-container matColumnDef="users">
                  <th mat-header-cell *matHeaderCellDef>Usuarios</th>
                  <td mat-cell *matCellDef="let t">{{ t.userCount }}</td>
                </ng-container>
                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Estado</th>
                  <td mat-cell *matCellDef="let t">
                    <span class="status-badge" [class]="t.status.toLowerCase()">{{ t.status }}</span>
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="['name', 'plan', 'users', 'status']"></tr>
                <tr mat-row *matRowDef="let row; columns: ['name', 'plan', 'users', 'status'];"></tr>
              </table>
              <a routerLink="/spradmin/tenants" class="view-all">Ver todos →</a>
            </mat-card-content>
          </mat-card>

          <mat-card>
            <mat-card-header>
              <mat-card-title>Suscripciones por Plan</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <table mat-table [dataSource]="data.subscriptionsByPlan" class="full-width">
                <ng-container matColumnDef="plan">
                  <th mat-header-cell *matHeaderCellDef>Plan</th>
                  <td mat-cell *matCellDef="let s">{{ s.planName }}</td>
                </ng-container>
                <ng-container matColumnDef="count">
                  <th mat-header-cell *matHeaderCellDef>Cantidad</th>
                  <td mat-cell *matCellDef="let s">{{ s.count }}</td>
                </ng-container>
                <ng-container matColumnDef="revenue">
                  <th mat-header-cell *matHeaderCellDef>Ingreso</th>
                  <td mat-cell *matCellDef="let s">\${{ s.revenue | number:'1.2-2' }}</td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="['plan', 'count', 'revenue']"></tr>
                <tr mat-row *matRowDef="let row; columns: ['plan', 'count', 'revenue'];"></tr>
              </table>
            </mat-card-content>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard h1 {
      margin-bottom: 24px;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 50px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .stat-card mat-card-content {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
    }

    .stat-card mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }

    .stat-info h3 {
      margin: 0;
      font-size: 28px;
      font-weight: 500;
    }

    .stat-info p {
      margin: 0;
      color: #666;
    }

    .tables-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 16px;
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

    .view-all {
      display: block;
      text-align: right;
      margin-top: 16px;
      color: #667eea;
      text-decoration: none;
    }

    .section-title {
      font-size: 18px;
      font-weight: 500;
      color: #333;
      margin: 24px 0 12px 0;
      padding-bottom: 8px;
      border-bottom: 2px solid #667eea;
    }

    .section-title:first-of-type {
      margin-top: 0;
    }

    .stat-info small {
      display: block;
      color: #888;
      font-size: 12px;
      margin-top: 4px;
    }

    .stat-card.highlight {
      border-left: 4px solid #2196f3;
    }

    .stat-card.paid {
      border-left: 4px solid #4caf50;
    }

    .stat-card.pending {
      border-left: 4px solid #ff9800;
    }

    .stat-card.overdue {
      border-left: 4px solid #f44336;
    }

    .stat-card.positive h3 {
      color: #4caf50;
    }

    .stat-card.negative h3 {
      color: #f44336;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .chart-card mat-card-content {
      padding: 16px;
      height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .chart-card canvas {
      max-height: 280px;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  data: AdminDashboard | null = null;
  loading = true;

  // Revenue Chart
  revenueChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Ingresos',
      backgroundColor: '#667eea',
      borderColor: '#5a67d8',
      borderWidth: 1
    }]
  };

  revenueChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `$${(context.parsed.y ?? 0).toLocaleString()}`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `$${value.toLocaleString()}`
        }
      }
    }
  };

  // Plan Distribution Chart
  planChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: ['#667eea', '#48bb78', '#ed8936', '#f56565', '#9f7aea'],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  };

  planChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { padding: 20 }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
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
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.data = response.data;
          this.updateCharts();
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  updateCharts(): void {
    if (!this.data) return;

    // Update Revenue Chart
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

    // Update Plan Chart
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
    const lastMonth = this.data.stats.newTenantsLastMonth;
    const thisMonth = this.data.stats.newTenantsThisMonth;
    if (lastMonth === 0) {
      return thisMonth > 0 ? 100 : 0;
    }
    return ((thisMonth - lastMonth) / lastMonth) * 100;
  }
}
