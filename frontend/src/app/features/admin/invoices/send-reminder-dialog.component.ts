import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { InvoiceService } from '../../../core/services/invoice.service';
import { InvoiceListItem } from '../../../core/models';

@Component({
  selector: 'app-send-reminder-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>Enviar Recordatorio</h2>
    <mat-dialog-content>
      <div class="invoice-info">
        <p><strong>Factura:</strong> {{ data.invoice.invoiceNumber }}</p>
        <p><strong>Tenant:</strong> {{ data.invoice.tenantName }}</p>
        <p><strong>Monto:</strong> \${{ data.invoice.amount | number:'1.2-2' }}</p>
        <p><strong>Vencimiento:</strong> {{ data.invoice.dueDate | date:'dd/MM/yyyy' }}</p>
      </div>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Mensaje personalizado (opcional)</mat-label>
        <textarea matInput [(ngModel)]="customMessage" rows="5"
          placeholder="Dejar vacío para usar el mensaje estándar de recordatorio"></textarea>
        <mat-hint>El mensaje estándar incluye datos de la factura y vencimiento</mat-hint>
      </mat-form-field>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close [disabled]="loading">Cancelar</button>
      <button mat-raised-button color="primary" (click)="send()" [disabled]="loading">
        @if (loading) {
          <mat-spinner diameter="20"></mat-spinner>
        } @else {
          Enviar Recordatorio
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .invoice-info {
      background: #fff8e1;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 16px;
      border: 1px solid #ffb300;
    }

    .invoice-info p {
      margin: 4px 0;
    }

    .full-width {
      width: 100%;
    }

    mat-dialog-content {
      min-width: 400px;
    }
  `]
})
export class SendReminderDialogComponent {
  private dialogRef = inject(MatDialogRef<SendReminderDialogComponent>);
  private invoiceService = inject(InvoiceService);
  data = inject<{ invoice: InvoiceListItem }>(MAT_DIALOG_DATA);

  customMessage = '';
  loading = false;

  send(): void {
    this.loading = true;
    this.invoiceService.sendReminder(this.data.invoice.id, {
      customMessage: this.customMessage || undefined
    }).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.dialogRef.close(true);
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
