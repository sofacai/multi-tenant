import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <h1>Dashboard</h1>
          <p class="page-subtitle">Bienvenido de vuelta, {{ auth.currentUser?.firstName }}</p>
        </div>
      </div>

      <mat-card class="welcome-card">
        <mat-card-content>
          <mat-icon class="welcome-icon">waving_hand</mat-icon>
          <h2>Bienvenido a tu panel de control</h2>
          <p>Desde aqui puedes gestionar tu cuenta y ver tus notificaciones.</p>
        </mat-card-content>
      </mat-card>

      <div class="info-cards">
        <mat-card>
          <mat-card-header>
            <div class="card-icon primary">
              <mat-icon>business</mat-icon>
            </div>
            <mat-card-title>Tu Negocio</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="info-row">
              <span class="info-label">Nombre</span>
              <span class="info-value">{{ auth.currentUser?.tenantName || 'N/A' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Rol</span>
              <span class="info-value">{{ getRoleName(auth.currentUser?.role) }}</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card>
          <mat-card-header>
            <div class="card-icon info">
              <mat-icon>person</mat-icon>
            </div>
            <mat-card-title>Tu Cuenta</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="info-row">
              <span class="info-label">Email</span>
              <span class="info-value">{{ auth.currentUser?.email }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Usuario</span>
              <span class="info-value">{{ auth.currentUser?.firstName }} {{ auth.currentUser?.lastName }}</span>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .welcome-card {
      text-align: center;
      padding: var(--space-8);
      margin-bottom: var(--space-5);
      background: linear-gradient(135deg, var(--primary-light) 0%, rgba(139, 92, 246, 0.1) 100%);
      border: 1px solid var(--primary);
    }

    .welcome-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--primary);
      margin-bottom: var(--space-4);
    }

    .welcome-card h2 {
      margin: 0 0 var(--space-2);
      font-size: 1.25rem;
    }

    .welcome-card p {
      color: var(--text-muted);
      margin: 0;
    }

    .info-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: var(--space-5);
    }

    .card-icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: var(--space-3);

      mat-icon {
        color: white;
        font-size: 22px;
        width: 22px;
        height: 22px;
      }

      &.primary {
        background: linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%);
      }

      &.info {
        background: linear-gradient(135deg, var(--info) 0%, #60a5fa 100%);
      }
    }

    mat-card-header {
      display: flex;
      align-items: center;
      margin-bottom: var(--space-3);
    }

    mat-card-content {
      padding-top: var(--space-3);
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      padding: var(--space-3) 0;
      border-bottom: 1px solid var(--border-light);

      &:last-child {
        border-bottom: none;
      }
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
  `]
})
export class DashboardComponent {
  auth = inject(AuthService);

  getRoleName(role: string | undefined): string {
    switch (role) {
      case 'SuperAdmin': return 'Super Administrador';
      case 'Admin': return 'Administrador';
      case 'User': return 'Usuario';
      default: return role || 'N/A';
    }
  }
}
