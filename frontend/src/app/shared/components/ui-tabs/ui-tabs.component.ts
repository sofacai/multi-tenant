import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export interface Tab {
  id: string;
  label: string;
  icon?: string;
  badge?: number | string;
  disabled?: boolean;
}

@Component({
  selector: 'ui-tabs',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="tabs-container">
      <div class="tabs" role="tablist">
        @for (tab of tabs; track tab.id) {
          <button
            class="tab"
            [class.active]="activeTab === tab.id"
            [disabled]="tab.disabled"
            (click)="selectTab(tab)"
            role="tab"
            [attr.aria-selected]="activeTab === tab.id"
            type="button"
          >
            @if (tab.icon) {
              <mat-icon>{{ tab.icon }}</mat-icon>
            }
            <span>{{ tab.label }}</span>
            @if (tab.badge !== undefined) {
              <span class="tab-badge">{{ tab.badge }}</span>
            }
          </button>
        }
      </div>
      <div class="tab-content">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .tabs-container {
      display: flex;
      flex-direction: column;
    }

    .tabs {
      display: flex;
      gap: var(--space-1);
      border-bottom: 1px solid var(--border-light);
      padding: 0 var(--space-1);
      overflow-x: auto;
    }

    .tab {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-4);
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-muted);
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      margin-bottom: -1px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s ease;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }

    .tab:hover:not(:disabled) {
      color: var(--text-dark);
    }

    .tab.active {
      color: var(--primary);
      border-bottom-color: var(--primary);
    }

    .tab:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .tab-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      font-size: 0.6875rem;
      font-weight: 600;
      background: var(--bg-input);
      color: var(--text-muted);
      border-radius: 10px;
    }

    .tab.active .tab-badge {
      background: var(--primary-light);
      color: var(--primary);
    }

    .tab-content {
      padding-top: var(--space-4);
    }
  `]
})
export class UiTabsComponent {
  @Input() tabs: Tab[] = [];
  @Input() activeTab = '';
  @Output() tabChange = new EventEmitter<string>();

  selectTab(tab: Tab): void {
    if (!tab.disabled && this.activeTab !== tab.id) {
      this.activeTab = tab.id;
      this.tabChange.emit(tab.id);
    }
  }
}
