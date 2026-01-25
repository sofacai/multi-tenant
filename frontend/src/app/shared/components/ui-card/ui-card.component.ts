import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card" [class.card-hover]="hover">
      @if (title || subtitle) {
        <div class="card-header">
          <div class="card-header-text">
            @if (title) { <h4 class="card-title">{{ title }}</h4> }
            @if (subtitle) { <p class="card-subtitle">{{ subtitle }}</p> }
          </div>
          <div class="card-header-actions">
            <ng-content select="[card-actions]"></ng-content>
          </div>
        </div>
      }
      <div class="card-body" [class.no-padding]="noPadding">
        <ng-content></ng-content>
      </div>
      <ng-content select="[card-footer]"></ng-content>
    </div>
  `,
  styles: [`
    .card {
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
      overflow: hidden;
    }

    .card-hover {
      transition: box-shadow 0.2s ease;
      &:hover { box-shadow: var(--shadow-sm); }
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4) var(--space-5);
      border-bottom: 1px solid var(--border-light);
      background: var(--bg-input);
      gap: var(--space-4);
    }

    .card-header-text {
      flex: 1;
      min-width: 0;
    }

    .card-title {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-dark);
      margin: 0;
    }

    .card-subtitle {
      font-size: 0.8125rem;
      color: var(--text-muted);
      margin: 4px 0 0;
    }

    .card-header-actions {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .card-body {
      padding: var(--space-5);
    }

    .card-body.no-padding {
      padding: 0;
    }
  `]
})
export class UiCardComponent {
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() hover = false;
  @Input() noPadding = false;
}
