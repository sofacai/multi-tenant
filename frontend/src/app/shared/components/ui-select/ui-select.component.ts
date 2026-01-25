import { Component, Input, forwardRef, ElementRef, HostListener, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export interface SelectOption {
  value: any;
  label: string;
  icon?: string;
  disabled?: boolean;
}

@Component({
  selector: 'ui-select',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => UiSelectComponent),
    multi: true
  }],
  template: `
    <div class="select-wrapper" #selectWrapper>
      @if (label) {
        <label class="select-label">{{ label }}</label>
      }
      <div
        #selectControl
        class="select-control"
        [class.open]="isOpen"
        [class.disabled]="disabled"
        [class.has-value]="value !== null && value !== undefined"
        (click)="toggle()">
        <span class="select-value">
          {{ getSelectedLabel() || placeholder || 'Seleccionar...' }}
        </span>
        <mat-icon class="select-arrow">expand_more</mat-icon>
      </div>

      @if (hint) {
        <span class="select-hint">{{ hint }}</span>
      }
      @if (error) {
        <span class="select-error">{{ error }}</span>
      }
    </div>

    @if (isOpen && !disabled) {
      <div class="select-dropdown-overlay" (click)="close()"></div>
      <div
        class="select-dropdown"
        [style.top.px]="dropdownTop"
        [style.left.px]="dropdownLeft"
        [style.width.px]="dropdownWidth">
        @if (searchable && options.length > 5) {
          <div class="select-search">
            <mat-icon>search</mat-icon>
            <input
              type="text"
              placeholder="Buscar..."
              [value]="searchTerm"
              (input)="onSearch($event)"
              (click)="$event.stopPropagation()">
          </div>
        }
        <div class="select-options">
          @for (opt of filteredOptions; track opt.value) {
            <div
              class="select-option"
              [class.selected]="isSelected(opt.value)"
              [class.disabled]="opt.disabled"
              (click)="selectOption(opt, $event)">
              @if (opt.icon) {
                <mat-icon class="option-icon">{{ opt.icon }}</mat-icon>
              }
              <span>{{ opt.label }}</span>
              @if (isSelected(opt.value)) {
                <mat-icon class="check-icon">check</mat-icon>
              }
            </div>
          } @empty {
            <div class="select-empty">
              <span>No hay opciones</span>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
      position: relative;
    }

    .select-wrapper {
      position: relative;
      width: 100%;
    }

    .select-label {
      display: block;
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-dark);
      margin-bottom: var(--space-2);
    }

    .select-control {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      min-height: 42px;
      padding: 10px 14px;
      font-size: 0.875rem;
      color: var(--text-muted);
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.15s ease;
      user-select: none;
    }

    .select-control:hover:not(.disabled) {
      border-color: var(--text-muted);
    }

    .select-control.open {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-light);
    }

    .select-control.has-value {
      color: var(--text-dark);
    }

    .select-control.disabled {
      background-color: var(--bg-input);
      cursor: not-allowed;
      opacity: 0.7;
    }

    .select-value {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .select-arrow {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: var(--text-muted);
      transition: transform 0.2s ease;
      flex-shrink: 0;
      margin-left: var(--space-2);
    }

    .select-control.open .select-arrow {
      transform: rotate(180deg);
    }

    .select-dropdown-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 99998;
    }

    .select-dropdown {
      position: fixed;
      z-index: 99999;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
      overflow: hidden;
      animation: selectSlideDown 0.15s ease;
    }

    @keyframes selectSlideDown {
      from {
        opacity: 0;
        transform: translateY(-8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .select-search {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
      border-bottom: 1px solid var(--border-light);

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: var(--text-muted);
      }

      input {
        flex: 1;
        border: none;
        outline: none;
        font-size: 0.875rem;
        background: transparent;
        color: var(--text-dark);

        &::placeholder {
          color: var(--text-muted);
        }
      }
    }

    .select-options {
      max-height: 240px;
      overflow-y: auto;
      padding: var(--space-1);
    }

    .select-option {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: 10px 12px;
      font-size: 0.875rem;
      color: var(--text-default);
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: all 0.1s ease;
    }

    .select-option:hover:not(.disabled) {
      background: var(--bg-hover);
    }

    .select-option.selected {
      background: var(--primary-light);
      color: var(--primary);
      font-weight: 500;
    }

    .select-option.disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .option-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: var(--text-muted);
    }

    .select-option.selected .option-icon {
      color: var(--primary);
    }

    .check-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      margin-left: auto;
      color: var(--primary);
    }

    .select-empty {
      padding: var(--space-4);
      text-align: center;
      color: var(--text-muted);
      font-size: 0.875rem;
    }

    .select-hint {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: var(--space-1);
    }

    .select-error {
      display: block;
      font-size: 0.75rem;
      color: var(--danger);
      margin-top: var(--space-1);
    }

    /* Scrollbar styles */
    .select-options::-webkit-scrollbar {
      width: 6px;
    }

    .select-options::-webkit-scrollbar-track {
      background: transparent;
    }

    .select-options::-webkit-scrollbar-thumb {
      background: var(--border-color);
      border-radius: 3px;
    }

    .select-options::-webkit-scrollbar-thumb:hover {
      background: var(--text-muted);
    }
  `]
})
export class UiSelectComponent implements ControlValueAccessor, OnDestroy {
  @Input() label?: string;
  @Input() placeholder?: string;
  @Input() options: SelectOption[] = [];
  @Input() hint?: string;
  @Input() error?: string;
  @Input() disabled = false;
  @Input() searchable = true;

  @ViewChild('selectControl') selectControl!: ElementRef;

  value: any = null;
  isOpen = false;
  searchTerm = '';
  filteredOptions: SelectOption[] = [];

  dropdownTop = 0;
  dropdownLeft = 0;
  dropdownWidth = 0;

  onChange: any = () => {};
  onTouched: any = () => {};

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
      this.updateDropdownPosition();
    }
  }

  ngOnInit(): void {
    this.filteredOptions = [...this.options];
  }

  ngOnChanges(): void {
    this.filteredOptions = [...this.options];
    this.searchTerm = '';
  }

  ngOnDestroy(): void {
    this.isOpen = false;
  }

  toggle(): void {
    if (this.disabled) return;

    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    this.isOpen = true;
    this.filteredOptions = [...this.options];
    this.searchTerm = '';
    this.updateDropdownPosition();
  }

  close(): void {
    this.isOpen = false;
    this.searchTerm = '';
    this.filteredOptions = [...this.options];
  }

  updateDropdownPosition(): void {
    if (!this.selectControl) return;

    const rect = this.selectControl.nativeElement.getBoundingClientRect();
    this.dropdownTop = rect.bottom + 4;
    this.dropdownLeft = rect.left;
    this.dropdownWidth = rect.width;

    // Check if dropdown would go off screen bottom
    const dropdownHeight = 250; // approximate max height
    if (this.dropdownTop + dropdownHeight > window.innerHeight) {
      // Position above the control instead
      this.dropdownTop = rect.top - dropdownHeight - 4;
      if (this.dropdownTop < 0) {
        this.dropdownTop = rect.bottom + 4;
      }
    }
  }

  selectOption(option: SelectOption, event: MouseEvent): void {
    event.stopPropagation();
    if (option.disabled) return;

    this.value = option.value;
    this.onChange(this.value);
    this.close();
  }

  isSelected(value: any): boolean {
    return this.value === value;
  }

  getSelectedLabel(): string {
    const selected = this.options.find(opt => opt.value === this.value);
    return selected?.label || '';
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
    const term = this.searchTerm.toLowerCase();

    if (!term) {
      this.filteredOptions = [...this.options];
    } else {
      this.filteredOptions = this.options.filter(opt =>
        opt.label.toLowerCase().includes(term)
      );
    }
  }

  // ControlValueAccessor
  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
