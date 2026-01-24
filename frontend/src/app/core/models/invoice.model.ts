export type InvoiceStatus = 'Pending' | 'Paid' | 'Overdue' | 'Cancelled';

export interface InvoiceListItem {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  invoiceNumber: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
  status: InvoiceStatus;
  dueDate: string;
  paidAt?: string;
  createdAt: string;
}

export interface InvoiceDetail {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  invoiceNumber: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
  status: InvoiceStatus;
  dueDate: string;
  paidAt?: string;
  paymentMethod?: string;
  paymentReference?: string;
  notes?: string;
  reminderSentAt?: string;
  paymentConfirmationSentAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface TenantInvoice {
  id: string;
  invoiceNumber: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
  status: InvoiceStatus;
  dueDate: string;
  paidAt?: string;
  paymentMethod?: string;
  createdAt: string;
}

export interface MarkInvoicePaidRequest {
  paymentMethod: string;
  paymentReference?: string;
  notes?: string;
  sendConfirmation?: boolean;
  confirmationMessage?: string;
}

export interface SendReminderRequest {
  customMessage?: string;
}

export interface CreateInvoiceRequest {
  tenantId: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
  dueDays?: number;
}
