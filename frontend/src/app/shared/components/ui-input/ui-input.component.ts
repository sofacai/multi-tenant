import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ui-input',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => UiInputComponent),
    multi: true
  }],
  template: `
    <div class="form-group">
      @if (label) {
        <label class="form-label">{{ label }}</label>
      }
      <div class="input-wrapper" [class.has-icon]="icon">
        @if (icon) {
          <mat-icon class="input-icon">{{ icon }}</mat-icon>
        }
        @if (type === 'textarea') {
          <textarea
            class="form-input"
            [placeholder]="placeholder"
            [disabled]="disabled"
            [rows]="rows"
            [(ngModel)]="value"
            (ngModelChange)="onChange($event)"
            (blur)="onTouched()">
          </textarea>
        } @else {
          <input
            class="form-input"
            [type]="type"
            [placeholder]="placeholder"
            [disabled]="disabled"
            [(ngModel)]="value"
            (ngModelChange)="onChange($event)"
            (blur)="onTouched()">
        }
      </div>
      @if (hint) {
        <span class="form-hint">{{ hint }}</span>
      }
      @if (error) {
        <span class="form-error">{{ error }}</span>
      }
    </div>
  `,
  styles: [`
    .form-group {
      margin-bottom: var(--space-4);
    }

    .form-label {
      display: block;
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-dark);
      margin-bottom: var(--space-2);
    }

    .input-wrapper {
      position: relative;
    }

    .input-wrapper.has-icon .form-input {
      padding-left: 40px;
    }

    .input-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: var(--text-muted);
      pointer-events: none;
    }

    .form-input {
      width: 100%;
      padding: 10px 14px;
      font-size: 0.875rem;
      font-family: inherit;
      color: var(--text-dark);
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      transition: all 0.15s ease;
      outline: none;

      &:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 3px var(--primary-light);
      }

      &::placeholder {
        color: var(--text-light);
      }

      &:disabled {
        background: var(--bg-input);
        cursor: not-allowed;
        opacity: 0.7;
      }
    }

    textarea.form-input {
      min-height: 80px;
      resize: vertical;
    }

    .form-hint {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: var(--space-1);
    }

    .form-error {
      display: block;
      font-size: 0.75rem;
      color: var(--danger);
      margin-top: var(--space-1);
    }
  `]
})
export class UiInputComponent implements ControlValueAccessor {
  @Input() label?: string;
  @Input() type: 'text' | 'email' | 'password' | 'number' | 'textarea' = 'text';
  @Input() placeholder = '';
  @Input() hint?: string;
  @Input() error?: string;
  @Input() icon?: string;
  @Input() disabled = false;
  @Input() rows = 3;

  value: any = '';
  onChange: any = () => {};
  onTouched: any = () => {};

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
