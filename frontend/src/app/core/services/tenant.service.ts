import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  PaginatedList,
  Tenant,
  TenantDetail,
  CreateTenantRequest,
  UpdateTenantRequest,
  UpdateTenantStatusRequest,
  TenantStatus,
  ChangeTenantPlanRequest,
  TenantAuditLog,
  ChangeTenantAdminRequest,
  ResetAdminPasswordRequest
} from '../models';

export interface TenantExistsResponse {
  exists: boolean;
  name?: string;
  slug?: string;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TenantService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/admin/tenants`;

  // Public endpoint - no auth required
  checkTenantExists(slug: string): Observable<TenantExistsResponse> {
    return this.http.get<TenantExistsResponse>(`${environment.apiUrl}/public/tenants/${slug}/exists`);
  }

  getTenants(
    page = 1,
    pageSize = 10,
    search?: string,
    status?: TenantStatus
  ): Observable<ApiResponse<PaginatedList<Tenant>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);

    return this.http.get<ApiResponse<PaginatedList<Tenant>>>(this.baseUrl, { params });
  }

  getTenant(id: string): Observable<ApiResponse<TenantDetail>> {
    return this.http.get<ApiResponse<TenantDetail>>(`${this.baseUrl}/${id}`);
  }

  createTenant(request: CreateTenantRequest): Observable<ApiResponse<{ id: string }>> {
    return this.http.post<ApiResponse<{ id: string }>>(this.baseUrl, request);
  }

  updateTenant(id: string, request: UpdateTenantRequest): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}/${id}`, request);
  }

  updateTenantStatus(id: string, request: UpdateTenantStatusRequest): Observable<ApiResponse> {
    return this.http.patch<ApiResponse>(`${this.baseUrl}/${id}/status`, request);
  }

  changeTenantPlan(id: string, request: ChangeTenantPlanRequest): Observable<ApiResponse> {
    return this.http.patch<ApiResponse>(`${this.baseUrl}/${id}/plan`, request);
  }

  getAuditLog(
    id: string,
    eventType?: string,
    page = 1,
    pageSize = 20
  ): Observable<ApiResponse<PaginatedList<TenantAuditLog>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (eventType) params = params.set('eventType', eventType);

    return this.http.get<ApiResponse<PaginatedList<TenantAuditLog>>>(`${this.baseUrl}/${id}/audit-log`, { params });
  }

  changeTenantAdmin(id: string, request: ChangeTenantAdminRequest): Observable<ApiResponse> {
    return this.http.patch<ApiResponse>(`${this.baseUrl}/${id}/admin`, request);
  }

  resetAdminPassword(id: string, request: ResetAdminPasswordRequest): Observable<ApiResponse> {
    return this.http.patch<ApiResponse>(`${this.baseUrl}/${id}/admin/password`, request);
  }

  resendAdminInvitation(tenantId: string, invitationId: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/${tenantId}/admin/resend-invitation`, { invitationId });
  }
}
