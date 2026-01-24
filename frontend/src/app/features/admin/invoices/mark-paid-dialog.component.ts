import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { InvoiceService } from '../../../core/services/invoice.service';
import { InvoiceListItem } from '../../../core/models';

@Component({
  selector: 'app-mark-paid-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>Marcar como Pagado</h2>
    <mat-dialog-content>
      <div class="invoice-info">
        <p><strong>Factura:</strong> {{ data.invoice.invoiceNumber }}</p>
        <p><strong>Tenant:</strong> {{ data.invoice.tenantName }}</p>
        <p><strong>Monto:</strong> \${{ data.invoice.amount | number:'1.2-2' }}</p>
      </div>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Método de pago</mat-label>
        <mat-select [(ngModel)]="paymentMethod" required>
          <mat-option value="Transferencia">Transferencia</mat-option>
          <mat-option value="Efectivo">Efectivo</mat-option>
          <mat-option value="Tarjeta">Tarjeta</mat-option>
          <mat-option value="MercadoPago">MercadoPago</mat-option>
          <mat-option value="Otro">Otro</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Referencia de pago</mat-label>
        <input matInput [(ngModel)]="paymentReference" placeholder="N° de operación, comprobante, etc.">
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Notas internas</mat-label>
        <textarea matInput [(ngModel)]="notes" rows="2"></textarea>
      </mat-form-field>

      <mat-checkbox [(ngModel)]="sendConfirmation">
        Enviar confirmación al cliente
      </mat-checkbox>

      @if (sendConfirmation) {
        <mat-form-field appearance="outline" class="full-width" style="margin-top: 16px;">
          <mat-label>Mensaje de confirmación (opcional)</mat-label>
          <textarea matInput [(ngModel)]="confirmationMessage" rows="3"
            placeholder="Dejar vacío para usar mensaje estándar"></textarea>
        </mat-form-field>
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close [disabled]="loading">Cancelar</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="loading || !paymentMethod">
        @if (loading) {
          <mat-spinner diameter="20"></mat-spinner>
        } @else {
          Confirmar Pago
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .invoice-info {
      background: #f5f5f5;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 16px;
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
export class MarkPaidDialogComponent {
  private dialogRef = inject(MatDialogRef<MarkPaidDialogComponent>);
  private invoiceService = inject(InvoiceService);
  data = inject<{ invoice: InvoiceListItem }>(MAT_DIALOG_DATA);

  paymentMethod = '';
  paymentReference = '';
  notes = '';
  sendConfirmation = true;
  confirmationMessage = '';
  loading = false;

  save(): void {
    if (!this.paymentMethod) return;

    this.loading = true;
    this.invoiceService.markAsPaid(this.data.invoice.id, {
      paymentMethod: this.paymentMethod,
      paymentReference: this.paymentReference || undefined,
      notes: this.notes || undefined,
      sendConfirmation: this.sendConfirmation,
      confirmationMessage: this.confirmationMessage || undefined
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
