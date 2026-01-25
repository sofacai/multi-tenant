import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NotificationService } from '../../../core/services';
import { Notification } from '../../../core/models';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <h1>Notificaciones</h1>
          <p class="page-subtitle">Revisa tus notificaciones</p>
        </div>
        <div class="page-actions">
          <button mat-raised-button color="primary" (click)="markAllAsRead()" [disabled]="markingAll">
            <mat-icon>done_all</mat-icon>
            Marcar todas como leídas
          </button>
        </div>
      </div>

      @if (loading) {
        <div class="loading-state"><mat-spinner></mat-spinner></div>
      } @else {
        @if (notifications.length === 0) {
          <div class="empty-state">
            <mat-icon>notifications_none</mat-icon>
            <h3>Sin notificaciones</h3>
            <p>No tienes notificaciones pendientes</p>
          </div>
        } @else {
          <mat-card>
            <mat-card-content class="notification-list">
              @for (notification of notifications; track notification.id) {
                <div class="notification-item" [class.unread]="!notification.isRead" (click)="markAsRead(notification)">
                  <div class="notification-icon" [class]="notification.type">
                    <mat-icon>{{ getIcon(notification.type) }}</mat-icon>
                  </div>
                  <div class="notification-content">
                    <div class="notification-title">{{ notification.title }}</div>
                    <div class="notification-message">{{ notification.message }}</div>
                    <div class="notification-time">{{ notification.createdAt | date:'short' }}</div>
                  </div>
                  @if (!notification.isRead) {
                    <div class="unread-indicator"></div>
                  }
                </div>
              }
            </mat-card-content>
          </mat-card>
        }
      }
    </div>
  `,
  styles: [`
    .notification-list {
      padding: 0 !important;
    }

    .notification-item {
      display: flex;
      align-items: flex-start;
      gap: var(--space-4);
      padding: var(--space-4) var(--space-5);
      border-bottom: 1px solid var(--border-light);
      cursor: pointer;
      transition: background-color 0.15s ease;
      position: relative;

      &:last-child {
        border-bottom: none;
      }

      &:hover {
        background: var(--bg-input);
      }

      &.unread {
        background: var(--primary-light);
      }
    }

    .notification-icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }

      &.info {
        background: rgba(59, 130, 246, 0.1);
        mat-icon { color: var(--info); }
      }

      &.warning {
        background: rgba(245, 158, 11, 0.1);
        mat-icon { color: var(--warning); }
      }

      &.success {
        background: rgba(16, 185, 129, 0.1);
        mat-icon { color: var(--success); }
      }

      &.error {
        background: rgba(239, 68, 68, 0.1);
        mat-icon { color: var(--danger); }
      }

      &.new_tenant, &.tenant_registered {
        background: rgba(16, 185, 129, 0.1);
        mat-icon { color: var(--success); }
      }

      &.user_limit_reached, &.client_limit_reached {
        background: rgba(239, 68, 68, 0.1);
        mat-icon { color: var(--danger); }
      }

      &.user_limit_warning, &.client_limit_warning {
        background: rgba(245, 158, 11, 0.1);
        mat-icon { color: var(--warning); }
      }

      &.invoice_pending {
        background: rgba(59, 130, 246, 0.1);
        mat-icon { color: var(--info); }
      }

      &.invoice_overdue {
        background: rgba(239, 68, 68, 0.1);
        mat-icon { color: var(--danger); }
      }
    }

    .notification-content {
      flex: 1;
      min-width: 0;
    }

    .notification-title {
      font-weight: 500;
      color: var(--text-dark);
      margin-bottom: var(--space-1);
    }

    .notification-message {
      font-size: 0.875rem;
      color: var(--text-muted);
      margin-bottom: var(--space-2);
    }

    .notification-time {
      font-size: 0.75rem;
      color: var(--text-light);
    }

    .unread-indicator {
      width: 8px;
      height: 8px;
      border-radius: var(--radius-full);
      background: var(--primary);
      flex-shrink: 0;
      margin-top: var(--space-2);
    }
  `]
})
export class NotificationsComponent implements OnInit {
  private notificationService = inject(NotificationService);
  private snackBar = inject(MatSnackBar);

  notifications: Notification[] = [];
  loading = true;
  markingAll = false;

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.notificationService.getNotifications(1, 50).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.notifications = response.data.items;
        }
      },
      error: () => this.loading = false
    });
  }

  markAsRead(notification: Notification): void {
    if (notification.isRead) return;
    this.notificationService.markAsRead(notification.id).subscribe({
      next: () => notification.isRead = true
    });
  }

  markAllAsRead(): void {
    this.markingAll = true;
    this.notificationService.markAllAsRead().subscribe({
      next: (response) => {
        this.markingAll = false;
        if (response.success) {
          this.notifications.forEach(n => n.isRead = true);
          this.snackBar.open('Todas marcadas como leídas', 'Cerrar', { duration: 3000 });
        }
      },
      error: () => this.markingAll = false
    });
  }

  getIcon(type: string): string {
    const icons: Record<string, string> = {
      info: 'info',
      warning: 'warning',
      success: 'check_circle',
      error: 'error',
      // Business events
      new_tenant: 'business',
      tenant_registered: 'how_to_reg',
      user_limit_reached: 'group_off',
      user_limit_warning: 'group',
      client_limit_reached: 'person_off',
      client_limit_warning: 'people',
      invoice_pending: 'receipt',
      invoice_overdue: 'receipt_long'
    };
    return icons[type] || 'notifications';
  }
}
