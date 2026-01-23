import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Profile, UpdateProfileRequest, ChangePasswordRequest } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/profile`;

  getProfile(): Observable<ApiResponse<Profile>> {
    return this.http.get<ApiResponse<Profile>>(this.baseUrl);
  }

  updateProfile(request: UpdateProfileRequest): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(this.baseUrl, request);
  }

  changePassword(request: ChangePasswordRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/change-password`, request);
  }

  updateAvatar(avatarUrl: string): Observable<ApiResponse> {
    return this.http.patch<ApiResponse>(`${this.baseUrl}/avatar`, { avatarUrl });
  }
}
