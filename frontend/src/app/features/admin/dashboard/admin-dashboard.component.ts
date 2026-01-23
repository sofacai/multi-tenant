import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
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
    RouterLink
  ],
  template: `
    <div class="dashboard">
      <h1>Dashboard</h1>

      @if (loading) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else if (data) {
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

          <mat-card class="stat-card revenue">
            <mat-card-content>
              <mat-icon style="color: #4caf50">attach_money</mat-icon>
              <div class="stat-info">
                <h3>\${{ data.stats.monthlyRevenue | number:'1.2-2' }}</h3>
                <p>Ingreso Mensual</p>
              </div>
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
              <a routerLink="/admin/tenants" class="view-all">Ver todos →</a>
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
  `]
})
export class AdminDashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  data: AdminDashboard | null = null;
  loading = true;

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.dashboardService.getAdminDashboard().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.data = response.data;
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
