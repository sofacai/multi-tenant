import { Component, Input, Output, EventEmitter, ContentChildren, QueryList, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-container">
      <table class="table">
        <thead>
          <tr>
            @for (col of columns; track col.key) {
              <th [style.width]="col.width">{{ col.label }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of data; track trackBy ? trackBy(row) : $index) {
            <tr [class.clickable]="rowClick.observed" (click)="rowClick.emit(row)">
              @for (col of columns; track col.key) {
                <td [class]="col.cellClass">
                  @if (col.template) {
                    <ng-container *ngTemplateOutlet="col.template; context: { $implicit: row, row: row }"></ng-container>
                  } @else {
                    {{ getNestedValue(row, col.key) }}
                  }
                </td>
              }
            </tr>
          } @empty {
            <tr>
              <td [attr.colspan]="columns.length">
                <div class="empty-state">
                  <ng-content select="[empty]"></ng-content>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .table-container {
      overflow-x: auto;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
    }

    .table th {
      text-align: left;
      padding: var(--space-3) var(--space-4);
      font-size: 0.6875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      background: var(--bg-input);
      border-bottom: 1px solid var(--border-light);
      white-space: nowrap;
    }

    .table td {
      padding: var(--space-3) var(--space-4);
      font-size: 0.875rem;
      color: var(--text-default);
      border-bottom: 1px solid var(--border-light);
      vertical-align: middle;
    }

    .table tbody tr:last-child td {
      border-bottom: none;
    }

    .table tbody tr:hover {
      background: var(--bg-hover);
    }

    .table tbody tr.clickable {
      cursor: pointer;
    }

    .empty-state {
      padding: var(--space-8) var(--space-4);
      text-align: center;
    }
  `]
})
export class UiTableComponent<T = any> {
  @Input() columns: TableColumn[] = [];
  @Input() data: T[] = [];
  @Input() trackBy?: (row: T) => any;
  @Output() rowClick = new EventEmitter<T>();

  getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((o, p) => o?.[p], obj);
  }
}

export interface TableColumn {
  key: string;
  label: string;
  width?: string;
  cellClass?: string;
  template?: TemplateRef<any>;
}
