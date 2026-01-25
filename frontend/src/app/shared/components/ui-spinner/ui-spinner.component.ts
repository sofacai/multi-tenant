import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="spinner-container" [class]="'spinner-' + size">
      <div class="spinner"></div>
      @if (text) {
        <span class="spinner-text">{{ text }}</span>
      }
    </div>
  `,
  styles: [`
    .spinner-container {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
    }

    .spinner {
      border-radius: 50%;
      border-style: solid;
      border-color: var(--primary);
      border-top-color: transparent;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .spinner-sm .spinner {
      width: 16px;
      height: 16px;
      border-width: 2px;
    }

    .spinner-md .spinner {
      width: 24px;
      height: 24px;
      border-width: 3px;
    }

    .spinner-lg .spinner {
      width: 40px;
      height: 40px;
      border-width: 4px;
    }

    .spinner-text {
      font-size: 0.875rem;
      color: var(--text-muted);
    }
  `]
})
export class UiSpinnerComponent {
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() text?: string;
}
