import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  Plan,
  PlanSummary,
  PlanDetail,
  CreatePlanRequest,
  UpdatePlanRequest
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class PlanService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/admin/plans`;

  getPlans(activeOnly?: boolean): Observable<ApiResponse<PlanSummary[]>> {
    let params = new HttpParams();
    if (activeOnly !== undefined) {
      params = params.set('activeOnly', activeOnly.toString());
    }
    return this.http.get<ApiResponse<PlanSummary[]>>(this.baseUrl, { params });
  }

  getPlan(id: string): Observable<ApiResponse<Plan>> {
    return this.http.get<ApiResponse<Plan>>(`${this.baseUrl}/${id}`);
  }

  getPlanDetail(id: string): Observable<ApiResponse<PlanDetail>> {
    return this.http.get<ApiResponse<PlanDetail>>(`${this.baseUrl}/${id}/detail`);
  }

  createPlan(request: CreatePlanRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(this.baseUrl, request);
  }

  updatePlan(id: string, request: UpdatePlanRequest): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}/${id}`, request);
  }
}
