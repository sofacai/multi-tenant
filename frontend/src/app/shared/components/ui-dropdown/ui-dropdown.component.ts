import { Component, Input, Output, EventEmitter, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export interface DropdownItem {
  label: string;
  icon?: string;
  value?: any;
  divider?: boolean;
  disabled?: boolean;
  danger?: boolean;
}

@Component({
  selector: 'ui-dropdown',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="dropdown" [class.open]="isOpen">
      <button
        class="dropdown-trigger"
        [class]="triggerClass"
        (click)="toggle($event)"
        type="button"
      >
        <ng-content select="[trigger]"></ng-content>
        @if (!hasCustomTrigger) {
          <mat-icon>more_vert</mat-icon>
        }
      </button>

      @if (isOpen) {
        <div class="dropdown-menu" [class]="'dropdown-' + position">
          @for (item of items; track item.label) {
            @if (item.divider) {
              <div class="dropdown-divider"></div>
            } @else {
              <button
                class="dropdown-item"
                [class.danger]="item.danger"
                [disabled]="item.disabled"
                (click)="selectItem(item)"
                type="button"
              >
                @if (item.icon) {
                  <mat-icon>{{ item.icon }}</mat-icon>
                }
                <span>{{ item.label }}</span>
              </button>
            }
          }
          <ng-content></ng-content>
        </div>
      }
    </div>
  `,
  styles: [`
    .dropdown {
      position: relative;
      display: inline-block;
    }

    .dropdown-trigger {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-2);
      background: transparent;
      border: none;
      border-radius: var(--radius-md);
      cursor: pointer;
      color: var(--text-muted);
      transition: all 0.15s ease;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .dropdown-trigger:hover {
      background: var(--bg-hover);
      color: var(--text-dark);
    }

    .dropdown-menu {
      position: absolute;
      z-index: 100;
      min-width: 180px;
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      padding: var(--space-1);
      animation: dropdownFade 0.15s ease;
    }

    @keyframes dropdownFade {
      from {
        opacity: 0;
        transform: translateY(-8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .dropdown-right {
      right: 0;
      top: 100%;
      margin-top: var(--space-1);
    }

    .dropdown-left {
      left: 0;
      top: 100%;
      margin-top: var(--space-1);
    }

    .dropdown-top-right {
      right: 0;
      bottom: 100%;
      margin-bottom: var(--space-1);
    }

    .dropdown-top-left {
      left: 0;
      bottom: 100%;
      margin-bottom: var(--space-1);
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      width: 100%;
      padding: var(--space-2) var(--space-3);
      font-size: 0.875rem;
      color: var(--text-default);
      background: transparent;
      border: none;
      border-radius: var(--radius-sm);
      cursor: pointer;
      text-align: left;
      transition: all 0.1s ease;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: var(--text-muted);
      }
    }

    .dropdown-item:hover:not(:disabled) {
      background: var(--bg-hover);
    }

    .dropdown-item:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .dropdown-item.danger {
      color: var(--danger);
    }

    .dropdown-item.danger mat-icon {
      color: var(--danger);
    }

    .dropdown-item.danger:hover:not(:disabled) {
      background: rgba(239, 68, 68, 0.1);
    }

    .dropdown-divider {
      height: 1px;
      background: var(--border-light);
      margin: var(--space-1) 0;
    }
  `]
})
export class UiDropdownComponent {
  @Input() items: DropdownItem[] = [];
  @Input() position: 'left' | 'right' | 'top-left' | 'top-right' = 'right';
  @Input() triggerClass = '';
  @Input() hasCustomTrigger = false;
  @Output() itemSelected = new EventEmitter<DropdownItem>();

  isOpen = false;

  constructor(private elementRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    this.isOpen = !this.isOpen;
  }

  selectItem(item: DropdownItem): void {
    if (!item.disabled) {
      this.itemSelected.emit(item);
      this.isOpen = false;
    }
  }
}
