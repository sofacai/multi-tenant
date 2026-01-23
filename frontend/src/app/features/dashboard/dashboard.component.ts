import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="dashboard-page">
      <h1>Dashboard</h1>

      <mat-card class="welcome-card">
        <mat-card-content>
          <mat-icon class="welcome-icon">waving_hand</mat-icon>
          <h2>Bienvenido, {{ auth.currentUser?.firstName }}!</h2>
          <p>Este es tu panel de control. Desde aquí puedes gestionar tu cuenta y ver tus notificaciones.</p>
        </mat-card-content>
      </mat-card>

      <div class="info-cards">
        <mat-card>
          <mat-card-header>
            <mat-icon mat-card-avatar>business</mat-icon>
            <mat-card-title>Tu Tenant</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p><strong>Nombre:</strong> {{ auth.currentUser?.tenantName || 'N/A' }}</p>
            <p><strong>Rol:</strong> {{ getRoleName(auth.currentUser?.role) }}</p>
          </mat-card-content>
        </mat-card>

        <mat-card>
          <mat-card-header>
            <mat-icon mat-card-avatar>person</mat-icon>
            <mat-card-title>Tu Cuenta</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p><strong>Email:</strong> {{ auth.currentUser?.email }}</p>
            <p><strong>Usuario:</strong> {{ auth.currentUser?.firstName }} {{ auth.currentUser?.lastName }}</p>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    h1 {
      margin-bottom: 24px;
    }

    .welcome-card {
      text-align: center;
      padding: 40px;
      margin-bottom: 24px;
    }

    .welcome-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #667eea;
      margin-bottom: 16px;
    }

    .welcome-card h2 {
      margin: 0 0 10px;
    }

    .welcome-card p {
      color: #666;
      margin: 0;
    }

    .info-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
    }

    mat-card-header mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #667eea;
    }

    mat-card-content p {
      margin: 8px 0;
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
