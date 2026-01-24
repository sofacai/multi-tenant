import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  PaginatedList,
  InvoiceListItem,
  InvoiceDetail,
  TenantInvoice,
  InvoiceStatus,
  MarkInvoicePaidRequest,
  SendReminderRequest,
  CreateInvoiceRequest
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/admin/invoices`;

  getInvoices(
    page = 1,
    pageSize = 10,
    search?: string,
    status?: InvoiceStatus,
    tenantId?: string,
    dateFrom?: string,
    dateTo?: string,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  ): Observable<ApiResponse<PaginatedList<InvoiceListItem>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('sortBy', sortBy)
      .set('sortOrder', sortOrder);

    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    if (tenantId) params = params.set('tenantId', tenantId);
    if (dateFrom) params = params.set('dateFrom', dateFrom);
    if (dateTo) params = params.set('dateTo', dateTo);

    return this.http.get<ApiResponse<PaginatedList<InvoiceListItem>>>(this.baseUrl, { params });
  }

  generateHistoricalInvoices(monthsBack = 6): Observable<ApiResponse<number>> {
    return this.http.post<ApiResponse<number>>(
      `${this.baseUrl}/generate-historical?monthsBack=${monthsBack}`,
      {}
    );
  }

  getInvoice(id: string): Observable<ApiResponse<InvoiceDetail>> {
    return this.http.get<ApiResponse<InvoiceDetail>>(`${this.baseUrl}/${id}`);
  }

  getTenantInvoices(
    tenantId: string,
    page = 1,
    pageSize = 10,
    status?: InvoiceStatus
  ): Observable<ApiResponse<PaginatedList<InvoiceListItem>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (status) params = params.set('status', status);

    return this.http.get<ApiResponse<PaginatedList<InvoiceListItem>>>(
      `${this.baseUrl}/tenant/${tenantId}`,
      { params }
    );
  }

  createInvoice(request: CreateInvoiceRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(this.baseUrl, request);
  }

  markAsPaid(id: string, request: MarkInvoicePaidRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/${id}/mark-paid`, request);
  }

  sendReminder(id: string, request: SendReminderRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/${id}/send-reminder`, request);
  }

  // For tenant admins to see their own billing
  getMyBilling(page = 1, pageSize = 10): Observable<ApiResponse<PaginatedList<TenantInvoice>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<ApiResponse<PaginatedList<TenantInvoice>>>(
      `${environment.apiUrl}/settings/billing`,
      { params }
    );
  }
}
