import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ui-button',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <button
      [type]="type"
      [class]="getClasses()"
      [disabled]="disabled || loading"
      (click)="handleClick($event)">
      @if (loading) {
        <span class="spinner"></span>
      } @else if (icon) {
        <mat-icon>{{ icon }}</mat-icon>
      }
      <span class="btn-text"><ng-content></ng-content></span>
    </button>
  `,
  styles: [`
    :host { display: inline-block; }

    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-family: inherit;
      font-weight: 600;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      white-space: nowrap;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        line-height: 1;
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        box-shadow: none;
      }

      &:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 2px;
      }
    }

    .btn-text:empty { display: none; }

    /* Sizes */
    .btn-sm {
      padding: 8px 14px;
      font-size: 0.8125rem;
      border-radius: 6px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }

    .btn-md {
      padding: 10px 20px;
      font-size: 0.875rem;
    }

    .btn-lg {
      padding: 14px 28px;
      font-size: 1rem;
      border-radius: 10px;
      mat-icon { font-size: 20px; width: 20px; height: 20px; }
    }

    /* Variants */
    .btn-primary {
      background: linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%);
      color: white;
      box-shadow: 0 2px 4px rgba(91, 107, 255, 0.3);
      &:hover:not(:disabled) {
        background: linear-gradient(135deg, #4f5bdc 0%, #6d28d9 100%);
        box-shadow: 0 4px 8px rgba(91, 107, 255, 0.4);
        transform: translateY(-1px);
      }
      &:active:not(:disabled) {
        transform: translateY(0);
        box-shadow: 0 1px 2px rgba(91, 107, 255, 0.3);
      }
    }

    .btn-secondary {
      background: white;
      color: var(--text-dark);
      border: 1px solid var(--border-color);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
      &:hover:not(:disabled) {
        background: var(--bg-hover);
        border-color: var(--text-muted);
      }
    }

    .btn-outline {
      background: transparent;
      color: var(--primary);
      border: 2px solid var(--primary);
      box-shadow: none;
      &:hover:not(:disabled) {
        background: var(--primary);
        color: white;
      }
    }

    .btn-ghost {
      background: transparent;
      color: var(--text-default);
      box-shadow: none;
      &:hover:not(:disabled) {
        background: var(--bg-hover);
      }
    }

    .btn-danger {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);
      &:hover:not(:disabled) {
        background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
        box-shadow: 0 4px 8px rgba(239, 68, 68, 0.4);
        transform: translateY(-1px);
      }
    }

    .btn-success {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      box-shadow: 0 2px 4px rgba(16, 185, 129, 0.3);
      &:hover:not(:disabled) {
        background: linear-gradient(135deg, #059669 0%, #047857 100%);
        box-shadow: 0 4px 8px rgba(16, 185, 129, 0.4);
        transform: translateY(-1px);
      }
    }

    /* Icon only */
    .btn-icon-only {
      padding: 10px;
      &.btn-sm { padding: 8px; }
      &.btn-lg { padding: 12px; }
    }

    /* Spinner */
    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid transparent;
      border-top-color: currentColor;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class UiButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() icon?: string;
  @Input() iconOnly = false;
  @Input() disabled = false;
  @Input() loading = false;
  @Output() clicked = new EventEmitter<MouseEvent>();

  handleClick(event: MouseEvent): void {
    if (!this.disabled && !this.loading) {
      this.clicked.emit(event);
    }
  }

  getClasses(): string {
    const classes = [`btn-${this.variant}`, `btn-${this.size}`];
    if (this.iconOnly) classes.push('btn-icon-only');
    return classes.join(' ');
  }
}
