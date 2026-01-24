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
import { MatTooltipModule } from '@angular/material/tooltip';
import { UserService } from '../../core/services';
import { User } from '../../core/models';
import { InviteUserDialogComponent } from './invite-user-dialog.component';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatTableModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatMenuModule, MatProgressSpinnerModule, MatDialogModule, MatSnackBarModule,
    MatTooltipModule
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
                <td mat-cell *matCellDef="let u">
                  @if (u.invitationId) {
                    <span class="pending-name">
                      {{ u.firstName || u.lastName ? (u.firstName + ' ' + u.lastName).trim() : 'Sin registrar' }}
                    </span>
                  } @else {
                    {{ u.firstName }} {{ u.lastName }}
                  }
                </td>
              </ng-container>
              <ng-container matColumnDef="email">
                <th mat-header-cell *matHeaderCellDef>Email</th>
                <td mat-cell *matCellDef="let u">{{ u.email }}</td>
              </ng-container>
              <ng-container matColumnDef="role">
                <th mat-header-cell *matHeaderCellDef>Rol</th>
                <td mat-cell *matCellDef="let u">{{ getRoleLabel(u.role) }}</td>
              </ng-container>
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let u">
                  <span class="status-badge" [class]="getStatusClass(u)">
                    {{ getStatusLabel(u) }}
                  </span>
                  @if (u.invitationId && u.invitationExpiresAt) {
                    <span class="expires-info" [matTooltip]="'Expira: ' + (u.invitationExpiresAt | date:'short')">
                      <mat-icon>schedule</mat-icon>
                    </span>
                  }
                </td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let u">
                  <button mat-icon-button [matMenuTriggerFor]="menu">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #menu="matMenu">
                    @if (u.invitationId) {
                      <!-- Pending invitation actions -->
                      <button mat-menu-item (click)="resendInvitation(u)" [disabled]="actionLoading">
                        <mat-icon>send</mat-icon> Reenviar invitacion
                      </button>
                      <button mat-menu-item (click)="cancelInvitation(u)" [disabled]="actionLoading">
                        <mat-icon>cancel</mat-icon> Cancelar invitacion
                      </button>
                    } @else {
                      <!-- Registered user actions -->
                      @if (u.status === 'Active') {
                        <button mat-menu-item (click)="updateStatus(u, 'Inactive')" [disabled]="actionLoading">
                          <mat-icon>block</mat-icon> Desactivar
                        </button>
                      } @else if (u.status === 'Inactive') {
                        <button mat-menu-item (click)="updateStatus(u, 'Active')" [disabled]="actionLoading">
                          <mat-icon>check_circle</mat-icon> Activar
                        </button>
                      }
                    }
                  </mat-menu>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" [class.pending-row]="row.invitationId"></tr>
            </table>

            @if (users.length === 0) {
              <div class="empty-state">
                <mat-icon>people_outline</mat-icon>
                <p>No hay usuarios</p>
              </div>
            }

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

    .status-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }
    .status-badge.active { background: #e8f5e9; color: #2e7d32; }
    .status-badge.inactive { background: #fff3e0; color: #ef6c00; }
    .status-badge.pending { background: #e3f2fd; color: #1565c0; }
    .status-badge.expired { background: #ffebee; color: #c62828; }

    .pending-row { background-color: #fafafa; }
    .pending-name { color: #757575; font-style: italic; }

    .expires-info {
      margin-left: 8px;
      vertical-align: middle;
      color: #9e9e9e;
    }
    .expires-info mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      vertical-align: middle;
    }

    .empty-state {
      text-align: center;
      padding: 40px;
      color: #757575;
    }
    .empty-state mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
    }
  `]
})
export class UsersListComponent implements OnInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  users: User[] = [];
  loading = true;
  actionLoading = false;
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

  getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      'Admin': 'Administrador',
      'User': 'Usuario',
      'SuperAdmin': 'Super Admin'
    };
    return labels[role] || role;
  }

  getStatusClass(user: User): string {
    if (user.invitationId) {
      return user.isInvitationExpired ? 'expired' : 'pending';
    }
    return user.status.toLowerCase();
  }

  getStatusLabel(user: User): string {
    if (user.invitationId) {
      return user.isInvitationExpired ? 'Expirada' : 'Pendiente';
    }
    const labels: Record<string, string> = {
      'Active': 'Activo',
      'Inactive': 'Inactivo',
      'Pending': 'Pendiente'
    };
    return labels[user.status] || user.status;
  }

  updateStatus(user: User, status: string): void {
    this.actionLoading = true;
    this.userService.updateUserStatus(user.id, status).subscribe({
      next: (response) => {
        this.actionLoading = false;
        if (response.success) {
          this.snackBar.open('Estado actualizado', 'Cerrar', { duration: 3000 });
          this.loadUsers();
        } else {
          this.snackBar.open(response.message || 'Error al actualizar estado', 'Cerrar', { duration: 3000 });
        }
      },
      error: (err) => {
        this.actionLoading = false;
        this.snackBar.open(err.error?.message || 'Error al actualizar estado', 'Cerrar', { duration: 3000 });
      }
    });
  }

  resendInvitation(user: User): void {
    if (!user.invitationId) return;

    this.actionLoading = true;
    this.userService.resendInvitation(user.invitationId).subscribe({
      next: (response) => {
        this.actionLoading = false;
        if (response.success) {
          this.snackBar.open('Invitacion reenviada', 'Cerrar', { duration: 3000 });
          this.loadUsers();
        } else {
          this.snackBar.open(response.message || 'Error al reenviar', 'Cerrar', { duration: 3000 });
        }
      },
      error: (err) => {
        this.actionLoading = false;
        this.snackBar.open(err.error?.message || 'Error al reenviar invitacion', 'Cerrar', { duration: 3000 });
      }
    });
  }

  cancelInvitation(user: User): void {
    if (!user.invitationId) return;

    this.actionLoading = true;
    this.userService.cancelInvitation(user.invitationId).subscribe({
      next: (response) => {
        this.actionLoading = false;
        if (response.success) {
          this.snackBar.open('Invitacion cancelada', 'Cerrar', { duration: 3000 });
          this.loadUsers();
        } else {
          this.snackBar.open(response.message || 'Error al cancelar', 'Cerrar', { duration: 3000 });
        }
      },
      error: (err) => {
        this.actionLoading = false;
        this.snackBar.open(err.error?.message || 'Error al cancelar invitacion', 'Cerrar', { duration: 3000 });
      }
    });
  }
}
