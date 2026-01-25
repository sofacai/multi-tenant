import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ui-icon-button',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <button
      class="icon-button"
      [class]="'icon-button-' + variant + ' icon-button-' + size"
      [disabled]="disabled"
      [title]="tooltip"
      [type]="type"
      (click)="clicked.emit($event)"
    >
      <mat-icon>{{ icon }}</mat-icon>
    </button>
  `,
  styles: [`
    .icon-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: none;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .icon-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* Sizes */
    .icon-button-sm {
      width: 28px;
      height: 28px;
      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }

    .icon-button-md {
      width: 36px;
      height: 36px;
      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .icon-button-lg {
      width: 44px;
      height: 44px;
      mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
      }
    }

    /* Variants */
    .icon-button-ghost {
      background: transparent;
      color: var(--text-muted);
    }

    .icon-button-ghost:hover:not(:disabled) {
      background: var(--bg-hover);
      color: var(--text-dark);
    }

    .icon-button-default {
      background: var(--bg-input);
      color: var(--text-default);
      border: 1px solid var(--border-light);
    }

    .icon-button-default:hover:not(:disabled) {
      background: var(--bg-hover);
      border-color: var(--border-dark);
    }

    .icon-button-primary {
      background: var(--primary);
      color: white;
    }

    .icon-button-primary:hover:not(:disabled) {
      background: var(--primary-dark);
    }

    .icon-button-danger {
      background: transparent;
      color: var(--danger);
    }

    .icon-button-danger:hover:not(:disabled) {
      background: rgba(239, 68, 68, 0.1);
    }
  `]
})
export class UiIconButtonComponent {
  @Input() icon = '';
  @Input() variant: 'ghost' | 'default' | 'primary' | 'danger' = 'ghost';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() disabled = false;
  @Input() tooltip = '';
  @Input() type: 'button' | 'submit' = 'button';
  @Output() clicked = new EventEmitter<MouseEvent>();
}
