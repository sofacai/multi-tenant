import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, ActivatedRoute, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService, NotificationService, SettingsService } from '../../../core/services';
import { Notification, TenantDetail } from '../../../core/models';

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
    MatBadgeModule,
    MatTooltipModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav mode="side" opened class="sidenav">
        <div class="logo">
          <h2>{{ tenantName }}</h2>
          @if (!auth.isSuperAdmin && slug) {
            <p class="tenant-slug">{{ slug }}</p>
          }
        </div>

        <mat-nav-list>
          @if (auth.isSuperAdmin) {
            <h3 matSubheader>Super Admin</h3>
            <a mat-list-item routerLink="/spradmin/dashboard" routerLinkActive="active">
              <mat-icon matListItemIcon>dashboard</mat-icon>
              <span matListItemTitle>Dashboard</span>
            </a>
            <a mat-list-item routerLink="/spradmin/tenants" routerLinkActive="active">
              <mat-icon matListItemIcon>business</mat-icon>
              <span matListItemTitle>Tenants</span>
            </a>
            <a mat-list-item routerLink="/spradmin/plans" routerLinkActive="active">
              <mat-icon matListItemIcon>credit_card</mat-icon>
              <span matListItemTitle>Planes</span>
            </a>
            <a mat-list-item routerLink="/spradmin/invoices" routerLinkActive="active">
              <mat-icon matListItemIcon>receipt_long</mat-icon>
              <span matListItemTitle>Facturacion</span>
            </a>
          } @else {
            <h3 matSubheader>Menu</h3>
            <a mat-list-item [routerLink]="['/', slug, 'dashboard']" routerLinkActive="active">
              <mat-icon matListItemIcon>dashboard</mat-icon>
              <span matListItemTitle>Dashboard</span>
            </a>

            @if (auth.isAdmin) {
              <h3 matSubheader>Administracion</h3>
              <a mat-list-item [routerLink]="['/', slug, 'users']" routerLinkActive="active">
                <mat-icon matListItemIcon>people</mat-icon>
                <span matListItemTitle>Usuarios</span>
              </a>
              <a mat-list-item [routerLink]="['/', slug, 'settings']" routerLinkActive="active">
                <mat-icon matListItemIcon>store</mat-icon>
                <span matListItemTitle>Mi Negocio</span>
              </a>
            }

            <h3 matSubheader>Cuenta</h3>
            <a mat-list-item [routerLink]="['/', slug, 'profile']" routerLinkActive="active">
              <mat-icon matListItemIcon>person</mat-icon>
              <span matListItemTitle>Mi Perfil</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary">
          <button mat-icon-button (click)="sidenav.toggle()">
            <mat-icon>menu</mat-icon>
          </button>
          <span class="spacer"></span>

          <!-- Notifications Bell -->
          <button mat-icon-button
                  [matMenuTriggerFor]="notificationsMenu"
                  (menuOpened)="onNotificationsOpen()"
                  matTooltip="Notificaciones"
                  class="notification-btn">
            <mat-icon [matBadge]="unreadCount"
                      matBadgeColor="warn"
                      matBadgeSize="small"
                      [matBadgeHidden]="unreadCount === 0">
              notifications
            </mat-icon>
          </button>

          <!-- Notifications Dropdown -->
          <mat-menu #notificationsMenu="matMenu" class="notifications-menu">
            <div class="notifications-header">
              <span>Notificaciones</span>
              @if (unreadCount > 0) {
                <button mat-button color="primary" (click)="markAllAsRead($event)">
                  Marcar todas leidas
                </button>
              }
            </div>
            <mat-divider></mat-divider>

            <div class="notifications-list">
              @if (loadingNotifications) {
                <div class="notifications-loading">
                  <mat-spinner diameter="24"></mat-spinner>
                </div>
              } @else if (recentNotifications.length === 0) {
                <div class="notifications-empty">
                  <mat-icon>notifications_none</mat-icon>
                  <span>No hay notificaciones</span>
                </div>
              } @else {
                @for (notification of recentNotifications; track notification.id) {
                  <div class="notification-item"
                       [class.unread]="!notification.isRead"
                       (click)="onNotificationClick(notification, $event)">
                    <div class="notification-icon">
                      <mat-icon>{{ getNotificationIcon(notification.type) }}</mat-icon>
                    </div>
                    <div class="notification-content">
                      <strong>{{ notification.title }}</strong>
                      <p>{{ notification.message }}</p>
                      <small>{{ notification.createdAt | date:'short' }}</small>
                    </div>
                  </div>
                }
              }
            </div>

            <mat-divider></mat-divider>
            <button mat-menu-item class="view-all-btn" (click)="goToNotifications()">
              <span>Ver todas</span>
              <mat-icon>arrow_forward</mat-icon>
            </button>
          </mat-menu>

          <span class="user-name">{{ auth.currentUser?.firstName }} {{ auth.currentUser?.lastName }}</span>
          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
          </button>
          <mat-menu #userMenu="matMenu">
            @if (!auth.isSuperAdmin && slug) {
              <button mat-menu-item [routerLink]="['/', slug, 'profile']">
                <mat-icon>person</mat-icon>
                Mi Perfil
              </button>
            }
            <button mat-menu-item (click)="auth.logout()">
              <mat-icon>logout</mat-icon>
              Cerrar Sesion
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
      font-size: 1.3rem;
    }

    .logo .tenant-slug {
      margin: 5px 0 0;
      font-size: 11px;
      color: #999;
      text-transform: lowercase;
    }

    mat-nav-list a.active {
      background: rgba(103, 126, 234, 0.1);
      color: #667eea;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .notification-btn {
      margin-right: 8px;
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

    /* Notifications dropdown styles */
    .notifications-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      font-weight: 500;
    }

    .notifications-header button {
      font-size: 12px;
    }

    .notifications-list {
      max-height: 350px;
      overflow-y: auto;
      min-width: 320px;
    }

    .notifications-loading {
      display: flex;
      justify-content: center;
      padding: 24px;
    }

    .notifications-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px;
      color: #999;
    }

    .notifications-empty mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      margin-bottom: 8px;
    }

    .notification-item {
      display: flex;
      padding: 12px 16px;
      cursor: pointer;
      border-left: 3px solid transparent;
    }

    .notification-item:hover {
      background: #f5f5f5;
    }

    .notification-item.unread {
      background: #e3f2fd;
      border-left-color: #1976d2;
    }

    .notification-icon {
      margin-right: 12px;
      color: #666;
    }

    .notification-content {
      flex: 1;
      min-width: 0;
    }

    .notification-content strong {
      display: block;
      font-size: 13px;
      margin-bottom: 2px;
    }

    .notification-content p {
      margin: 0;
      font-size: 12px;
      color: #666;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .notification-content small {
      color: #999;
      font-size: 11px;
    }

    .view-all-btn {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
      color: #1976d2;
    }

    .view-all-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `]
})
export class LayoutComponent implements OnInit {
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notificationService = inject(NotificationService);
  private settingsService = inject(SettingsService);

  unreadCount = 0;
  slug = '';
  tenantName = 'SaaS Factory';
  recentNotifications: Notification[] = [];
  loadingNotifications = false;

  ngOnInit(): void {
    this.slug = this.route.snapshot.paramMap.get('slug') || this.auth.tenantSlug || '';

    if (!this.slug) {
      this.slug = this.route.parent?.snapshot.paramMap.get('slug') || '';
    }

    this.loadUnreadCount();

    // Load tenant name for non-superadmin users
    if (!this.auth.isSuperAdmin) {
      this.loadTenantSettings();
    }
  }

  loadTenantSettings(): void {
    this.settingsService.getSettings().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.tenantName = response.data.name || 'Mi Negocio';
        }
      }
    });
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

  onNotificationsOpen(): void {
    this.loadingNotifications = true;
    this.notificationService.getNotifications(1, 5).subscribe({
      next: (response) => {
        this.loadingNotifications = false;
        if (response.success && response.data) {
          this.recentNotifications = response.data.items;
        }
      },
      error: () => {
        this.loadingNotifications = false;
      }
    });
  }

  onNotificationClick(notification: Notification, event: Event): void {
    event.stopPropagation();
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id).subscribe({
        next: () => {
          notification.isRead = true;
          this.unreadCount = Math.max(0, this.unreadCount - 1);
        }
      });
    }
  }

  markAllAsRead(event: Event): void {
    event.stopPropagation();
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.recentNotifications.forEach(n => n.isRead = true);
        this.unreadCount = 0;
      }
    });
  }

  getNotificationIcon(type: string): string {
    const icons: Record<string, string> = {
      'info': 'info',
      'warning': 'warning',
      'error': 'error',
      'success': 'check_circle',
      'invitation': 'mail',
      'user': 'person',
      'system': 'settings'
    };
    return icons[type] || 'notifications';
  }

  goToNotifications(): void {
    if (this.auth.isSuperAdmin) {
      this.router.navigate(['/spradmin/notifications']);
    } else if (this.slug) {
      this.router.navigate(['/', this.slug, 'notifications']);
    }
  }
}
