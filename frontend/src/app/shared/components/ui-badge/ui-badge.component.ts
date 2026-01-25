import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary' |
                           'active' | 'inactive' | 'pending' | 'paid' | 'overdue' | 'cancelled' |
                           'suspended' | 'unpaid';

@Component({
  selector: 'ui-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [class]="'badge-' + variant">
      <ng-content></ng-content>
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      font-size: 0.6875rem;
      font-weight: 600;
      border-radius: 20px;
      white-space: nowrap;
    }

    .badge-primary {
      background: var(--primary-light);
      color: var(--primary);
    }

    .badge-success, .badge-active, .badge-paid {
      background: rgba(16, 185, 129, 0.1);
      color: var(--success);
    }

    .badge-warning, .badge-pending {
      background: rgba(245, 158, 11, 0.1);
      color: var(--warning);
    }

    .badge-danger, .badge-overdue, .badge-suspended {
      background: rgba(239, 68, 68, 0.1);
      color: var(--danger);
    }

    .badge-info {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .badge-secondary, .badge-inactive, .badge-cancelled {
      background: var(--bg-input);
      color: var(--text-muted);
    }
  `]
})
export class UiBadgeComponent {
  @Input() variant: BadgeVariant = 'primary';
}
