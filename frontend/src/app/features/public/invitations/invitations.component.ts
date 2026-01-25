import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services';
import { Invitation } from '../../core/models';
import { InviteUserDialogComponent } from '../users/invite-user-dialog.component';

@Component({
  selector: 'app-invitations',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatSnackBarModule,
    MatDialogModule,
    MatSlideToggleModule
  ],
  template: `
    <div class="invitations-page">
      <div class="header">
        <h1>Invitaciones</h1>
        <div class="header-actions">
          <mat-slide-toggle [(ngModel)]="pendingOnly" (change)="loadInvitations()">
            Solo pendientes
          </mat-slide-toggle>
          <button mat-raised-button color="primary" (click)="openInviteDialog()">
            <mat-icon>person_add</mat-icon>
            Nueva Invitación
          </button>
        </div>
      </div>

      @if (loading) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else {
        <mat-card>
          <mat-card-content>
            <table mat-table [dataSource]="dataSource" class="full-width">
              <ng-container matColumnDef="email">
                <th mat-header-cell *matHeaderCellDef>Email</th>
                <td mat-cell *matCellDef="let invitation">{{ invitation.email }}</td>
              </ng-container>

              <ng-container matColumnDef="role">
                <th mat-header-cell *matHeaderCellDef>Rol</th>
                <td mat-cell *matCellDef="let invitation">{{ invitation.role }}</td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let invitation">
                  <mat-chip [class]="'status-' + invitation.status.toLowerCase()">
                    {{ getStatusLabel(invitation.status) }}
                  </mat-chip>
                </td>
              </ng-container>

              <ng-container matColumnDef="expiresAt">
                <th mat-header-cell *matHeaderCellDef>Expira</th>
                <td mat-cell *matCellDef="let invitation">
                  {{ invitation.expiresAt | date:'short' }}
                </td>
              </ng-container>

              <ng-container matColumnDef="createdAt">
                <th mat-header-cell *matHeaderCellDef>Creada</th>
                <td mat-cell *matCellDef="let invitation">
                  {{ invitation.createdAt | date:'short' }}
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let invitation">
                  @if (invitation.status === 'Pending') {
                    <button mat-icon-button color="primary" (click)="resendInvitation(invitation)" title="Reenviar">
                      <mat-icon>send</mat-icon>
                    </button>
                    <button mat-icon-button color="warn" (click)="cancelInvitation(invitation)" title="Cancelar">
                      <mat-icon>cancel</mat-icon>
                    </button>
                  }
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>

            @if (dataSource.data.length === 0) {
              <div class="no-data">
                <mat-icon>mail_outline</mat-icon>
                <p>No hay invitaciones</p>
              </div>
            }
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .header h1 {
      margin: 0;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 50px;
    }

    .full-width {
      width: 100%;
    }

    .status-pending {
      background-color: #fff3e0 !important;
      color: #e65100 !important;
    }

    .status-accepted {
      background-color: #e8f5e9 !important;
      color: #2e7d32 !important;
    }

    .status-expired {
      background-color: #fafafa !important;
      color: #757575 !important;
    }

    .status-cancelled {
      background-color: #ffebee !important;
      color: #c62828 !important;
    }

    .no-data {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    .no-data mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
    }
  `]
})
export class InvitationsComponent implements OnInit {
  private userService = inject(UserService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  displayedColumns = ['email', 'role', 'status', 'expiresAt', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<Invitation>([]);
  loading = true;
  pendingOnly = true;

  ngOnInit(): void {
    this.loadInvitations();
  }

  loadInvitations(): void {
    this.loading = true;
    this.userService.getInvitations(this.pendingOnly).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.dataSource.data = response.data;
        }
      },
      error: () => this.loading = false
    });
  }

  openInviteDialog(): void {
    const dialogRef = this.dialog.open(InviteUserDialogComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadInvitations();
      }
    });
  }

  resendInvitation(invitation: Invitation): void {
    this.userService.resendInvitation(invitation.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Invitación reenviada', 'Cerrar', { duration: 3000 });
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
      }
    });
  }

  cancelInvitation(invitation: Invitation): void {
    this.userService.cancelInvitation(invitation.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Invitación cancelada', 'Cerrar', { duration: 3000 });
          this.loadInvitations();
        } else {
          this.snackBar.open(response.message || 'Error', 'Cerrar', { duration: 5000 });
        }
      },
      error: (err) => {
        this.snackBar.open(err.error?.message || 'Error', 'Cerrar', { duration: 5000 });
      }
    });
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'Pending': return 'Pendiente';
      case 'Accepted': return 'Aceptada';
      case 'Expired': return 'Expirada';
      case 'Cancelled': return 'Cancelada';
      default: return status;
    }
  }
}
