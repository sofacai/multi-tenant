import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserService } from '../../core/services';
import { User } from '../../core/models';
import { InviteUserDialogComponent } from './invite-user-dialog.component';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatTableModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatMenuModule, MatProgressSpinnerModule, MatDialogModule, MatSnackBarModule
  ],
  template: `
    <div class="users-page">
      <div class="header">
        <h1>Usuarios</h1>
        <button mat-raised-button color="primary" (click)="openInviteDialog()">
          <mat-icon>person_add</mat-icon> Invitar Usuario
        </button>
      </div>

      <mat-card>
        <mat-card-content>
          <mat-form-field appearance="outline">
            <mat-label>Buscar</mat-label>
            <input matInput [(ngModel)]="search" (keyup.enter)="loadUsers()">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>

          @if (loading) {
            <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
          } @else {
            <table mat-table [dataSource]="users" class="full-width">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Nombre</th>
                <td mat-cell *matCellDef="let u">{{ u.firstName }} {{ u.lastName }}</td>
              </ng-container>
              <ng-container matColumnDef="email">
                <th mat-header-cell *matHeaderCellDef>Email</th>
                <td mat-cell *matCellDef="let u">{{ u.email }}</td>
              </ng-container>
              <ng-container matColumnDef="role">
                <th mat-header-cell *matHeaderCellDef>Rol</th>
                <td mat-cell *matCellDef="let u">{{ u.role }}</td>
              </ng-container>
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let u">
                  <span class="status-badge" [class]="u.status.toLowerCase()">{{ u.status }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let u">
                  <button mat-icon-button [matMenuTriggerFor]="menu">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #menu="matMenu">
                    @if (u.status === 'Active') {
                      <button mat-menu-item (click)="updateStatus(u, 'Inactive')">
                        <mat-icon>block</mat-icon> Desactivar
                      </button>
                    } @else {
                      <button mat-menu-item (click)="updateStatus(u, 'Active')">
                        <mat-icon>check_circle</mat-icon> Activar
                      </button>
                    }
                  </mat-menu>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>

            <mat-paginator [length]="totalCount" [pageSize]="pageSize" [pageIndex]="page - 1"
              [pageSizeOptions]="[10, 25, 50]" (page)="onPageChange($event)">
            </mat-paginator>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .loading { display: flex; justify-content: center; padding: 40px; }
    .full-width { width: 100%; }
    .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .status-badge.active { background: #e8f5e9; color: #2e7d32; }
    .status-badge.inactive { background: #fff3e0; color: #ef6c00; }
    .status-badge.pending { background: #e3f2fd; color: #1565c0; }
  `]
})
export class UsersListComponent implements OnInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  users: User[] = [];
  loading = true;
  totalCount = 0;
  page = 1;
  pageSize = 10;
  search = '';
  displayedColumns = ['name', 'email', 'role', 'status', 'actions'];

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getUsers(this.page, this.pageSize, this.search || undefined).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.users = response.data.items;
          this.totalCount = response.data.totalCount;
        }
      },
      error: () => this.loading = false
    });
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadUsers();
  }

  openInviteDialog(): void {
    const dialogRef = this.dialog.open(InviteUserDialogComponent, { width: '400px' });
    dialogRef.afterClosed().subscribe(result => { if (result) this.loadUsers(); });
  }

  updateStatus(user: User, status: string): void {
    this.userService.updateUserStatus(user.id, status).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Estado actualizado', 'Cerrar', { duration: 3000 });
          this.loadUsers();
        }
      }
    });
  }
}
