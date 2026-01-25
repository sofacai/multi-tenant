import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ui-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    @if (isOpen) {
      <div class="confirm-backdrop" (click)="onBackdropClick()">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <div class="confirm-icon" [class]="'confirm-icon-' + type">
            <mat-icon>{{ getIcon() }}</mat-icon>
          </div>
          <h3 class="confirm-title">{{ title }}</h3>
          @if (message) {
            <p class="confirm-message">{{ message }}</p>
          }
          <div class="confirm-actions">
            <button class="btn btn-secondary" (click)="onCancel()">
              {{ cancelText }}
            </button>
            <button class="btn" [class]="'btn-' + type" (click)="onConfirm()">
              {{ confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .confirm-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 1100;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-4);
      animation: fadeIn 0.15s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .confirm-dialog {
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      padding: var(--space-6);
      max-width: 400px;
      width: 100%;
      text-align: center;
      animation: confirmSlideIn 0.2s ease;
    }

    @keyframes confirmSlideIn {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    .confirm-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      margin-bottom: var(--space-4);

      mat-icon {
        font-size: 28px;
        width: 28px;
        height: 28px;
      }
    }

    .confirm-icon-danger {
      background: rgba(239, 68, 68, 0.1);
      color: var(--danger);
    }

    .confirm-icon-warning {
      background: rgba(245, 158, 11, 0.1);
      color: var(--warning);
    }

    .confirm-icon-info {
      background: rgba(99, 102, 241, 0.1);
      color: var(--primary);
    }

    .confirm-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-dark);
      margin: 0 0 var(--space-2) 0;
    }

    .confirm-message {
      font-size: 0.875rem;
      color: var(--text-muted);
      margin: 0 0 var(--space-5) 0;
      line-height: 1.5;
    }

    .confirm-actions {
      display: flex;
      gap: var(--space-3);
      justify-content: center;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-2) var(--space-4);
      font-size: 0.875rem;
      font-weight: 500;
      border-radius: var(--radius-md);
      border: none;
      cursor: pointer;
      transition: all 0.15s ease;
      min-width: 100px;
    }

    .btn-secondary {
      background: var(--bg-input);
      color: var(--text-default);
      border: 1px solid var(--border-light);
    }

    .btn-secondary:hover {
      background: var(--bg-hover);
    }

    .btn-danger {
      background: var(--danger);
      color: white;
    }

    .btn-danger:hover {
      background: #dc2626;
    }

    .btn-warning {
      background: var(--warning);
      color: #1a1a2e;
    }

    .btn-warning:hover {
      background: #d97706;
    }

    .btn-info {
      background: var(--primary);
      color: white;
    }

    .btn-info:hover {
      background: var(--primary-dark);
    }
  `]
})
export class UiConfirmDialogComponent {
  @Input() isOpen = false;
  @Input() title = '¿Estás seguro?';
  @Input() message = '';
  @Input() type: 'danger' | 'warning' | 'info' = 'danger';
  @Input() confirmText = 'Confirmar';
  @Input() cancelText = 'Cancelar';
  @Input() closeOnBackdrop = true;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  getIcon(): string {
    switch (this.type) {
      case 'danger': return 'warning';
      case 'warning': return 'error_outline';
      case 'info': return 'help_outline';
      default: return 'warning';
    }
  }

  onBackdropClick(): void {
    if (this.closeOnBackdrop) {
      this.onCancel();
    }
  }

  onConfirm(): void {
    this.confirmed.emit();
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
