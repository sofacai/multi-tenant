import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ui-pagination',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="pagination">
      <div class="pagination-info">
        Mostrando {{ startItem }}-{{ endItem }} de {{ totalItems }}
      </div>
      <div class="pagination-controls">
        <button
          class="pagination-btn"
          [disabled]="currentPage === 1"
          (click)="goToPage(1)"
          title="Primera página"
        >
          <mat-icon>first_page</mat-icon>
        </button>
        <button
          class="pagination-btn"
          [disabled]="currentPage === 1"
          (click)="goToPage(currentPage - 1)"
          title="Anterior"
        >
          <mat-icon>chevron_left</mat-icon>
        </button>

        @for (page of visiblePages; track page) {
          @if (page === '...') {
            <span class="pagination-ellipsis">...</span>
          } @else {
            <button
              class="pagination-btn pagination-page"
              [class.active]="page === currentPage"
              (click)="goToPage(+page)"
            >
              {{ page }}
            </button>
          }
        }

        <button
          class="pagination-btn"
          [disabled]="currentPage === totalPages"
          (click)="goToPage(currentPage + 1)"
          title="Siguiente"
        >
          <mat-icon>chevron_right</mat-icon>
        </button>
        <button
          class="pagination-btn"
          [disabled]="currentPage === totalPages"
          (click)="goToPage(totalPages)"
          title="Última página"
        >
          <mat-icon>last_page</mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .pagination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-3) var(--space-4);
      border-top: 1px solid var(--border-light);
      background: var(--bg-input);
    }

    .pagination-info {
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    .pagination-controls {
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }

    .pagination-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 32px;
      height: 32px;
      padding: 0 var(--space-1);
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-muted);
      background: transparent;
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.15s ease;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .pagination-btn:hover:not(:disabled) {
      background: var(--bg-hover);
      color: var(--text-dark);
    }

    .pagination-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .pagination-page {
      color: var(--text-default);
    }

    .pagination-page.active {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }

    .pagination-ellipsis {
      padding: 0 var(--space-2);
      color: var(--text-muted);
    }

    /* Mobile Responsive */
    @media (max-width: 768px) {
      .pagination {
        flex-direction: row;
        gap: var(--space-2);
        padding: var(--space-2) var(--space-3);
      }

      .pagination-info {
        font-size: 0.75rem;
        white-space: nowrap;
      }

      .pagination-controls {
        gap: 2px;
      }

      .pagination-btn {
        min-width: 28px;
        height: 28px;
        padding: 0;

        mat-icon {
          font-size: 18px;
          width: 18px;
          height: 18px;
        }
      }

      .pagination-page {
        font-size: 0.75rem;
      }

      .pagination-ellipsis {
        padding: 0 var(--space-1);
      }
    }

    @media (max-width: 480px) {
      .pagination-info {
        display: none;
      }
    }
  `]
})
export class UiPaginationComponent {
  @Input() currentPage = 1;
  @Input() totalItems = 0;
  @Input() pageSize = 10;
  @Output() pageChange = new EventEmitter<number>();

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize) || 1;
  }

  get startItem(): number {
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItem(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalItems);
  }

  get visiblePages(): (number | string)[] {
    const pages: (number | string)[] = [];
    const total = this.totalPages;
    const current = this.currentPage;

    if (total <= 7) {
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      if (current <= 3) {
        for (let i = 1; i <= 5; i++) pages.push(i);
        pages.push('...');
        pages.push(total);
      } else if (current >= total - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = total - 4; i <= total; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = current - 1; i <= current + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(total);
      }
    }

    return pages;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }
}
