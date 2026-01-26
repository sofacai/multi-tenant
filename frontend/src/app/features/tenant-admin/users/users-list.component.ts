import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { UserService } from '../../../core/services';
import { User } from '../../../core/models';
import { ToastService } from '../../../shared/services';
import {
  UiCardComponent,
  UiSpinnerComponent,
  UiBadgeComponent,
  BadgeVariant,
  UiEmptyStateComponent,
  UiDropdownComponent,
  DropdownItem,
  UiPaginationComponent,
  UiModalComponent,
  UiButtonComponent,
  UiSearchInputComponent,
  UiConfirmDialogComponent,
  UiSelectComponent,
  SelectOption
} from '../../../shared/components';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    UiCardComponent,
    UiSpinnerComponent,
    UiBadgeComponent,
    UiEmptyStateComponent,
    UiDropdownComponent,
    UiPaginationComponent,
    UiModalComponent,
    UiButtonComponent,
    UiSearchInputComponent,
    UiConfirmDialogComponent,
    UiSelectComponent
  ],
  template: `
    <div class="page animate-in">
      <div class="page-header">
        <div class="page-title">
          <h1>Usuarios</h1>
          <p class="page-subtitle">Gestiona los usuarios de tu negocio</p>
        </div>
        <div class="page-actions">
          <ui-button variant="outline" icon="person_add" (clicked)="openInviteModal()">
            Invitar Usuario
          </ui-button>
        </div>
      </div>

      <ui-card>
        <div card-header class="header-content">
          <h4>Lista de Usuarios</h4>
          <ui-search-input
            [value]="search"
            placeholder="Buscar usuarios..."
            (valueChange)="search = $event"
            (search)="loadUsers()">
          </ui-search-input>
        </div>

        @if (loading) {
          <div class="loading-state">
            <ui-spinner size="lg"></ui-spinner>
          </div>
        } @else {
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (u of users; track u.id) {
                  <tr [class.pending-row]="u.invitationId">
                    <td>
                      @if (u.invitationId) {
                        <span class="pending-name">
                          {{ u.firstName || u.lastName ? (u.firstName + ' ' + u.lastName).trim() : 'Sin registrar' }}
                        </span>
                      } @else {
                        {{ u.firstName }} {{ u.lastName }}
                      }
                    </td>
                    <td>{{ u.email }}</td>
                    <td>{{ getRoleLabel(u.role) }}</td>
                    <td>
                      <div class="status-cell">
                        <ui-badge [variant]="getStatusVariant(u)">
                          {{ getStatusLabel(u) }}
                        </ui-badge>
                        @if (u.invitationId && u.invitationExpiresAt) {
                          <span class="expires-info" [title]="'Expira: ' + (u.invitationExpiresAt | date:'short')">
                            <mat-icon>schedule</mat-icon>
                          </span>
                        }
                      </div>
                    </td>
                    <td>
                      <ui-dropdown
                        [items]="getMenuItems(u)"
                        (itemSelected)="onMenuAction($event, u)">
                      </ui-dropdown>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5">
                      <ui-empty-state
                        icon="people_outline"
                        title="No hay usuarios"
                        description="Invita a tu primer usuario para comenzar"
                        actionLabel="Invitar Usuario"
                        actionIcon="person_add"
                        (action)="openInviteModal()">
                      </ui-empty-state>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          @if (users.length > 0) {
            <ui-pagination
              [currentPage]="page"
              [totalItems]="totalCount"
              [pageSize]="pageSize"
              (pageChange)="goToPage($event)">
            </ui-pagination>
          }
        }
      </ui-card>
    </div>

    <!-- Invite User Modal -->
    <ui-modal
      [isOpen]="showInviteModal"
      title="Invitar Usuario"
      size="sm"
      (closed)="closeInviteModal()">
      <form [formGroup]="inviteForm" class="modal-form">
        <div class="form-group">
          <label class="form-label">Email *</label>
          <input
            type="email"
            class="form-input"
            formControlName="email"
            placeholder="usuario@ejemplo.com">
          @if (inviteForm.get('email')?.touched && inviteForm.get('email')?.errors?.['required']) {
            <span class="form-error">El email es requerido</span>
          }
          @if (inviteForm.get('email')?.touched && inviteForm.get('email')?.errors?.['email']) {
            <span class="form-error">Email invalido</span>
          }
        </div>

        <div class="form-group">
          <label class="form-label">Rol *</label>
          <ui-select
            [options]="roleOptions"
            formControlName="role"
            placeholder="Seleccionar rol...">
          </ui-select>
        </div>
      </form>
      <div modal-footer class="modal-actions">
        <ui-button variant="secondary" (clicked)="closeInviteModal()">Cancelar</ui-button>
        <ui-button
          variant="primary"
          icon="send"
          [loading]="processing"
          [disabled]="!inviteForm.valid"
          (clicked)="sendInvitation()">
          Enviar Invitacion
        </ui-button>
      </div>
    </ui-modal>

    <!-- Delete Confirmation Dialog -->
    <ui-confirm-dialog
      [isOpen]="showDeleteConfirm"
      title="Eliminar Usuario"
      [message]="'¿Estas seguro de eliminar a ' + (userToDelete?.firstName || '') + ' ' + (userToDelete?.lastName || '') + '? Esta accion no se puede deshacer.'"
      type="danger"
      confirmText="Eliminar"
      cancelText="Cancelar"
      (confirmed)="confirmDelete()"
      (cancelled)="cancelDelete()">
    </ui-confirm-dialog>
  `,
  styles: [`
    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .loading-state {
      display: flex;
      justify-content: center;
      padding: var(--space-8);
    }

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
    }

    .table td {
      padding: var(--space-3) var(--space-4);
      font-size: 0.875rem;
      color: var(--text-default);
      border-bottom: 1px solid var(--border-light);
    }

    .table tbody tr:hover {
      background: var(--bg-hover);
    }

    .pending-row {
      background-color: var(--bg-input) !important;
    }

    .pending-name {
      color: var(--text-muted);
      font-style: italic;
    }

    .status-cell {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .expires-info {
      color: var(--text-light);
      cursor: help;

      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
        vertical-align: middle;
      }
    }

    .modal-form {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .form-label {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-dark);
    }

    .form-input {
      padding: var(--space-2) var(--space-3);
      font-size: 0.875rem;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      background: var(--bg-card);
      color: var(--text-default);
    }

    .form-input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-light);
    }

    .form-error {
      font-size: 0.75rem;
      color: var(--danger);
    }

    .modal-actions {
      display: flex;
      gap: var(--space-3);
      justify-content: flex-end;
    }

    /* Mobile Responsive */
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        align-items: flex-start !important;
        gap: var(--space-3);

        ui-search-input {
          width: 100%;
        }
      }

      .table-container {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
      }

      .table {
        min-width: 500px;
      }
    }
  `]
})
export class UsersListComponent implements OnInit {
  private userService = inject(UserService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  users: User[] = [];
  loading = true;
  actionLoading = false;
  totalCount = 0;
  page = 1;
  pageSize = 10;
  search = '';

  showInviteModal = false;
  showDeleteConfirm = false;
  userToDelete: User | null = null;
  processing = false;

  inviteForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    role: ['User', Validators.required]
  });

  roleOptions: SelectOption[] = [
    { value: 'Admin', label: 'Administrador' },
    { value: 'User', label: 'Usuario' }
  ];

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  goToPage(newPage: number): void {
    this.page = newPage;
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

  getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      'Admin': 'Administrador',
      'User': 'Usuario',
      'SuperAdmin': 'Super Admin'
    };
    return labels[role] || role;
  }

  getStatusVariant(user: User): BadgeVariant {
    if (user.invitationId) {
      return user.isInvitationExpired ? 'danger' : 'pending';
    }
    const variants: Record<string, BadgeVariant> = {
      'Active': 'active',
      'Inactive': 'inactive',
      'Pending': 'pending'
    };
    return variants[user.status] || 'secondary';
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

  getMenuItems(user: User): DropdownItem[] {
    const items: DropdownItem[] = [];

    if (user.invitationId) {
      items.push(
        { label: 'Reenviar invitacion', icon: 'send', value: 'resend' },
        { label: 'Cancelar invitacion', icon: 'cancel', value: 'cancel', danger: true }
      );
    } else {
      if (user.status === 'Active') {
        items.push({ label: 'Desactivar', icon: 'block', value: 'deactivate' });
      } else if (user.status === 'Inactive') {
        items.push({ label: 'Activar', icon: 'check_circle', value: 'activate' });
      }
      // Add delete option for registered users (not pending invitations)
      items.push({ label: 'Eliminar', icon: 'delete', value: 'delete', danger: true });
    }

    return items;
  }

  onMenuAction(item: DropdownItem, user: User): void {
    switch (item.value) {
      case 'resend':
        this.resendInvitation(user);
        break;
      case 'cancel':
        this.cancelInvitation(user);
        break;
      case 'deactivate':
        this.updateStatus(user, 'Inactive');
        break;
      case 'activate':
        this.updateStatus(user, 'Active');
        break;
      case 'delete':
        this.openDeleteConfirm(user);
        break;
    }
  }

  openInviteModal(): void {
    this.inviteForm.reset({ email: '', role: 'User' });
    this.showInviteModal = true;
  }

  closeInviteModal(): void {
    this.showInviteModal = false;
  }

  sendInvitation(): void {
    if (!this.inviteForm.valid) return;

    this.processing = true;
    const { email, role } = this.inviteForm.value;

    this.userService.inviteUser({ email, firstName: '', lastName: '', role }).subscribe({
      next: (response) => {
        this.processing = false;
        if (response.success) {
          this.toastService.success('Invitacion enviada');
          this.closeInviteModal();
          this.loadUsers();
        } else {
          this.toastService.error(response.message || 'Error al enviar invitacion');
        }
      },
      error: (err) => {
        this.processing = false;
        this.toastService.error(err.error?.message || 'Error al enviar invitacion');
      }
    });
  }

  updateStatus(user: User, status: string): void {
    this.actionLoading = true;
    this.userService.updateUserStatus(user.id, status).subscribe({
      next: (response) => {
        this.actionLoading = false;
        if (response.success) {
          this.toastService.success('Estado actualizado');
          this.loadUsers();
        } else {
          this.toastService.error(response.message || 'Error al actualizar estado');
        }
      },
      error: (err) => {
        this.actionLoading = false;
        this.toastService.error(err.error?.message || 'Error al actualizar estado');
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
          this.toastService.success('Invitacion reenviada');
          this.loadUsers();
        } else {
          this.toastService.error(response.message || 'Error al reenviar');
        }
      },
      error: (err) => {
        this.actionLoading = false;
        this.toastService.error(err.error?.message || 'Error al reenviar invitacion');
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
          this.toastService.success('Invitacion cancelada');
          this.loadUsers();
        } else {
          this.toastService.error(response.message || 'Error al cancelar');
        }
      },
      error: (err) => {
        this.actionLoading = false;
        this.toastService.error(err.error?.message || 'Error al cancelar invitacion');
      }
    });
  }

  openDeleteConfirm(user: User): void {
    this.userToDelete = user;
    this.showDeleteConfirm = true;
  }

  cancelDelete(): void {
    this.showDeleteConfirm = false;
    this.userToDelete = null;
  }

  confirmDelete(): void {
    if (!this.userToDelete) return;

    this.actionLoading = true;
    this.userService.deleteUser(this.userToDelete.id).subscribe({
      next: (response) => {
        this.actionLoading = false;
        this.showDeleteConfirm = false;
        this.userToDelete = null;
        if (response.success) {
          this.toastService.success('Usuario eliminado');
          this.loadUsers();
        } else {
          this.toastService.error(response.message || 'Error al eliminar usuario');
        }
      },
      error: (err) => {
        this.actionLoading = false;
        this.showDeleteConfirm = false;
        this.userToDelete = null;
        this.toastService.error(err.error?.message || 'Error al eliminar usuario');
      }
    });
  }
}
