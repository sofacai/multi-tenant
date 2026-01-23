import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService, NotificationService } from '../../../core/services';
import { UserRole } from '../../../core/models';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav mode="side" opened class="sidenav">
        <div class="logo">
          <h2>SaaS Factory</h2>
        </div>

        <mat-nav-list>
          @if (auth.isSuperAdmin) {
            <h3 matSubheader>Super Admin</h3>
            <a mat-list-item routerLink="/admin/dashboard" routerLinkActive="active">
              <mat-icon matListItemIcon>dashboard</mat-icon>
              <span matListItemTitle>Dashboard</span>
            </a>
            <a mat-list-item routerLink="/admin/tenants" routerLinkActive="active">
              <mat-icon matListItemIcon>business</mat-icon>
              <span matListItemTitle>Tenants</span>
            </a>
            <a mat-list-item routerLink="/admin/plans" routerLinkActive="active">
              <mat-icon matListItemIcon>credit_card</mat-icon>
              <span matListItemTitle>Planes</span>
            </a>
          } @else {
            <h3 matSubheader>Menu</h3>
            <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
              <mat-icon matListItemIcon>dashboard</mat-icon>
              <span matListItemTitle>Dashboard</span>
            </a>

            @if (auth.isAdmin) {
              <h3 matSubheader>Administración</h3>
              <a mat-list-item routerLink="/users" routerLinkActive="active">
                <mat-icon matListItemIcon>people</mat-icon>
                <span matListItemTitle>Usuarios</span>
              </a>
              <a mat-list-item routerLink="/invitations" routerLinkActive="active">
                <mat-icon matListItemIcon>mail</mat-icon>
                <span matListItemTitle>Invitaciones</span>
              </a>
              <a mat-list-item routerLink="/settings" routerLinkActive="active">
                <mat-icon matListItemIcon>settings</mat-icon>
                <span matListItemTitle>Configuración</span>
              </a>
            }
          }

          <h3 matSubheader>Cuenta</h3>
          <a mat-list-item routerLink="/profile" routerLinkActive="active">
            <mat-icon matListItemIcon>person</mat-icon>
            <span matListItemTitle>Mi Perfil</span>
          </a>
          <a mat-list-item routerLink="/notifications" routerLinkActive="active">
            <mat-icon matListItemIcon [matBadge]="unreadCount" matBadgeColor="warn" [matBadgeHidden]="unreadCount === 0">
              notifications
            </mat-icon>
            <span matListItemTitle>Notificaciones</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary">
          <button mat-icon-button (click)="sidenav.toggle()">
            <mat-icon>menu</mat-icon>
          </button>
          <span class="spacer"></span>
          <span class="user-name">{{ auth.currentUser?.firstName }} {{ auth.currentUser?.lastName }}</span>
          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
          </button>
          <mat-menu #userMenu="matMenu">
            <button mat-menu-item routerLink="/profile">
              <mat-icon>person</mat-icon>
              Mi Perfil
            </button>
            <button mat-menu-item (click)="auth.logout()">
              <mat-icon>logout</mat-icon>
              Cerrar Sesión
            </button>
          </mat-menu>
        </mat-toolbar>

        <div class="content">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container {
      height: 100vh;
    }

    .sidenav {
      width: 250px;
      background: #fafafa;
    }

    .logo {
      padding: 20px;
      text-align: center;
      border-bottom: 1px solid #e0e0e0;
    }

    .logo h2 {
      margin: 0;
      color: #667eea;
    }

    mat-nav-list a.active {
      background: rgba(103, 126, 234, 0.1);
      color: #667eea;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .user-name {
      margin-right: 10px;
      font-size: 14px;
    }

    .content {
      padding: 20px;
      min-height: calc(100vh - 64px);
      background: #f5f5f5;
    }
  `]
})
export class LayoutComponent {
  auth = inject(AuthService);
  private notificationService = inject(NotificationService);

  unreadCount = 0;

  constructor() {
    this.loadUnreadCount();
  }

  loadUnreadCount(): void {
    this.notificationService.getUnreadCount().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.unreadCount = response.data.unreadCount;
        }
      }
    });
  }
}
