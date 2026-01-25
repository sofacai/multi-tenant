import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ui-stat-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="stat-card" [class.stat-card-clickable]="clickable">
      @if (icon) {
        <div class="stat-icon" [class]="'icon-' + color">
          <mat-icon>{{ icon }}</mat-icon>
        </div>
      }
      <div class="stat-body">
        <span class="stat-label">{{ label }}</span>
        <span class="stat-value">{{ value }}</span>
        @if (subtitle) {
          <span class="stat-subtitle">{{ subtitle }}</span>
        }
        @if (trend !== undefined) {
          <div class="stat-trend" [class.up]="trend >= 0" [class.down]="trend < 0">
            <mat-icon>{{ trend >= 0 ? 'arrow_upward' : 'arrow_downward' }}</mat-icon>
            {{ trend >= 0 ? '+' : '' }}{{ trend }}%
            @if (trendLabel) {
              <span class="trend-text">{{ trendLabel }}</span>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: white;
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.04);
      height: 100%;
    }

    .stat-card-clickable {
      cursor: pointer;
      transition: box-shadow 0.2s;
    }

    .stat-card-clickable:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    }

    .stat-icon {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .stat-icon mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    .icon-primary {
      background: #eef0ff;
      mat-icon { color: #5b6bff; }
    }

    .icon-success {
      background: #e6f7f1;
      mat-icon { color: #10b981; }
    }

    .icon-warning {
      background: #fef3e2;
      mat-icon { color: #f59e0b; }
    }

    .icon-danger {
      background: #fee2e2;
      mat-icon { color: #ef4444; }
    }

    .icon-info {
      background: #e8f4fd;
      mat-icon { color: #3b82f6; }
    }

    .stat-body {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .stat-label {
      font-size: 0.8125rem;
      font-weight: 500;
      color: #6b7280;
      margin-bottom: 4px;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #111827;
      line-height: 1.2;
    }

    .stat-subtitle {
      font-size: 0.75rem;
      color: #9ca3af;
      margin-top: 2px;
    }

    .stat-trend {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-size: 0.75rem;
      font-weight: 600;
      margin-top: 6px;
    }

    .stat-trend mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .stat-trend.up {
      color: #10b981;
    }

    .stat-trend.down {
      color: #ef4444;
    }

    .trend-text {
      color: #9ca3af;
      font-weight: 400;
      margin-left: 4px;
    }
  `]
})
export class UiStatCardComponent {
  @Input() label = '';
  @Input() value: string | number = '';
  @Input() subtitle?: string;
  @Input() icon?: string;
  @Input() color: 'primary' | 'success' | 'warning' | 'danger' | 'info' = 'primary';
  @Input() trend?: number;
  @Input() trendLabel?: string;
  @Input() clickable = false;
}
