import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, TenantDetail } from '../models';

export interface UpdateSettingsRequest {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  timezone: string;
}

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/settings`;

  getSettings(): Observable<ApiResponse<TenantDetail>> {
    return this.http.get<ApiResponse<TenantDetail>>(this.baseUrl);
  }

  updateSettings(request: UpdateSettingsRequest): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(this.baseUrl, request);
  }
}
