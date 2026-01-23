import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NotificationService } from '../../core/services';
import { Notification } from '../../core/models';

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
    <div class="notifications-page">
      <div class="header">
        <h1>Notificaciones</h1>
        <button mat-raised-button (click)="markAllAsRead()" [disabled]="markingAll">
          Marcar todas como leídas
        </button>
      </div>

      @if (loading) {
        <div class="loading"><mat-spinner></mat-spinner></div>
      } @else {
        <mat-card>
          @if (notifications.length === 0) {
            <mat-card-content class="empty">
              <mat-icon>notifications_none</mat-icon>
              <p>No tienes notificaciones</p>
            </mat-card-content>
          } @else {
            <mat-list>
              @for (notification of notifications; track notification.id) {
                <mat-list-item [class.unread]="!notification.isRead" (click)="markAsRead(notification)">
                  <mat-icon matListItemIcon>{{ getIcon(notification.type) }}</mat-icon>
                  <div matListItemTitle>{{ notification.title }}</div>
                  <div matListItemLine>{{ notification.message }}</div>
                  <div matListItemMeta>{{ notification.createdAt | date:'short' }}</div>
                </mat-list-item>
              }
            </mat-list>
          }
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .loading { display: flex; justify-content: center; padding: 50px; }
    .empty { text-align: center; padding: 40px; }
    .empty mat-icon { font-size: 64px; width: 64px; height: 64px; color: #ccc; }
    .empty p { color: #666; }
    mat-list-item.unread { background: #e3f2fd; }
    mat-list-item { cursor: pointer; }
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
      error: 'error'
    };
    return icons[type] || 'notifications';
  }
}
