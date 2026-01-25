import { Component, Input, Output, EventEmitter, ElementRef, HostListener, ViewChild, OnDestroy } from '@angular/core';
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
    <div class="dropdown">
      <button
        #triggerBtn
        class="dropdown-trigger"
        [class]="triggerClass"
        [class.open]="isOpen"
        (click)="toggle($event)"
        type="button"
      >
        <ng-content select="[trigger]"></ng-content>
        @if (!hasCustomTrigger) {
          <mat-icon>more_vert</mat-icon>
        }
      </button>
    </div>

    @if (isOpen) {
      <div class="dropdown-overlay" (click)="close()"></div>
      <div
        class="dropdown-menu"
        [style.top.px]="menuTop"
        [style.left.px]="menuLeft">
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
  `,
  styles: [`
    :host {
      display: inline-block;
      position: relative;
    }

    .dropdown {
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

    .dropdown-trigger:hover,
    .dropdown-trigger.open {
      background: var(--bg-hover);
      color: var(--text-dark);
    }

    .dropdown-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 99998;
    }

    .dropdown-menu {
      position: fixed;
      z-index: 99999;
      min-width: 160px;
      max-width: 220px;
      width: max-content;
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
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
export class UiDropdownComponent implements OnDestroy {
  @Input() items: DropdownItem[] = [];
  @Input() position: 'left' | 'right' | 'top-left' | 'top-right' = 'right';
  @Input() triggerClass = '';
  @Input() hasCustomTrigger = false;
  @Output() itemSelected = new EventEmitter<DropdownItem>();

  @ViewChild('triggerBtn') triggerBtn!: ElementRef;

  isOpen = false;
  menuTop = 0;
  menuLeft = 0;

  constructor(private elementRef: ElementRef) {}

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.isOpen && event.key === 'Escape') {
      this.close();
    }
  }

  @HostListener('window:resize')
  @HostListener('window:scroll', ['$event'])
  onWindowChange(): void {
    if (this.isOpen) {
      this.updateMenuPosition();
    }
  }

  ngOnDestroy(): void {
    this.isOpen = false;
  }

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    this.isOpen = true;
    this.updateMenuPosition();
  }

  close(): void {
    this.isOpen = false;
  }

  updateMenuPosition(): void {
    if (!this.triggerBtn) return;

    const rect = this.triggerBtn.nativeElement.getBoundingClientRect();
    const menuWidth = 200; // max approximate
    const menuHeight = this.items.filter(i => !i.divider).length * 36 + 16;

    // Default: below and aligned to trigger right edge
    let top = rect.bottom + 4;
    let left = rect.right - menuWidth;

    // Adjust based on position preference
    if (this.position === 'left' || this.position === 'top-left') {
      left = rect.left;
    }

    if (this.position === 'top-left' || this.position === 'top-right') {
      top = rect.top - menuHeight - 4;
    }

    // Keep within viewport bounds
    if (left < 8) {
      left = 8;
    }
    if (left + menuWidth > window.innerWidth - 8) {
      left = window.innerWidth - menuWidth - 8;
    }

    // If menu would go below viewport, show above
    if (top + menuHeight > window.innerHeight - 8) {
      top = rect.top - menuHeight - 4;
    }
    // If menu would go above viewport, show below
    if (top < 8) {
      top = rect.bottom + 4;
    }

    this.menuTop = top;
    this.menuLeft = left;
  }

  selectItem(item: DropdownItem): void {
    if (!item.disabled) {
      this.itemSelected.emit(item);
      this.close();
    }
  }
}
