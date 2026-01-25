import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  PaginatedList,
  User,
  UserDetail,
  InviteUserRequest,
  UpdateUserRequest,
  Invitation,
  UserRole
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/users`;
  private invitationsUrl = `${environment.apiUrl}/invitations`;

  // Users
  getUsers(
    page = 1,
    pageSize = 10,
    search?: string,
    status?: string,
    role?: string
  ): Observable<ApiResponse<PaginatedList<User>>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    if (role) params = params.set('role', role);

    return this.http.get<ApiResponse<PaginatedList<User>>>(this.baseUrl, { params });
  }

  getUser(id: string): Observable<ApiResponse<UserDetail>> {
    return this.http.get<ApiResponse<UserDetail>>(`${this.baseUrl}/${id}`);
  }

  inviteUser(request: InviteUserRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/invite`, request);
  }

  updateUser(id: string, request: UpdateUserRequest): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}/${id}`, request);
  }

  updateUserRole(id: string, role: UserRole): Observable<ApiResponse> {
    return this.http.patch<ApiResponse>(`${this.baseUrl}/${id}/role`, { role });
  }

  updateUserStatus(id: string, status: string): Observable<ApiResponse> {
    return this.http.patch<ApiResponse>(`${this.baseUrl}/${id}/status`, { status });
  }

  deleteUser(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.baseUrl}/${id}`);
  }

  // Invitations
  getInvitations(pendingOnly = true): Observable<ApiResponse<Invitation[]>> {
    const params = new HttpParams().set('pendingOnly', pendingOnly.toString());
    return this.http.get<ApiResponse<Invitation[]>>(this.invitationsUrl, { params });
  }

  resendInvitation(id: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.invitationsUrl}/${id}/resend`, {});
  }

  cancelInvitation(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.invitationsUrl}/${id}`);
  }
}
