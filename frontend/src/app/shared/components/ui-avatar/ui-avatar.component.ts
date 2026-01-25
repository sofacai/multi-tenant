import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-avatar',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (src) {
      <img
        class="avatar"
        [class]="'avatar-' + size"
        [src]="src"
        [alt]="alt"
        (error)="onImageError($event)"
      />
    } @else {
      <div class="avatar avatar-initials" [class]="'avatar-' + size">
        {{ initials }}
      </div>
    }
  `,
  styles: [`
    .avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      object-fit: cover;
      flex-shrink: 0;
    }

    .avatar-initials {
      background: var(--primary-light);
      color: var(--primary);
      font-weight: 600;
      text-transform: uppercase;
    }

    .avatar-xs {
      width: 24px;
      height: 24px;
      font-size: 0.625rem;
    }

    .avatar-sm {
      width: 32px;
      height: 32px;
      font-size: 0.75rem;
    }

    .avatar-md {
      width: 40px;
      height: 40px;
      font-size: 0.875rem;
    }

    .avatar-lg {
      width: 56px;
      height: 56px;
      font-size: 1.125rem;
    }

    .avatar-xl {
      width: 80px;
      height: 80px;
      font-size: 1.5rem;
    }
  `]
})
export class UiAvatarComponent {
  @Input() src?: string;
  @Input() alt = '';
  @Input() name = '';
  @Input() size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';

  fallbackUsed = false;

  get initials(): string {
    if (!this.name) return '?';
    const parts = this.name.trim().split(' ');
    if (parts.length >= 2) {
      return parts[0][0] + parts[parts.length - 1][0];
    }
    return parts[0].substring(0, 2);
  }

  onImageError(event: Event): void {
    this.fallbackUsed = true;
    this.src = undefined;
  }
}
