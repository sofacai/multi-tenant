import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PaginatedList, Notification, NotificationCount } from '../models';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/notifications`;

  getNotifications(
    page = 1,
    pageSize = 20,
    unreadOnly = false
  ): Observable<ApiResponse<PaginatedList<Notification>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('unreadOnly', unreadOnly.toString());

    return this.http.get<ApiResponse<PaginatedList<Notification>>>(this.baseUrl, { params });
  }

  getUnreadCount(): Observable<ApiResponse<NotificationCount>> {
    return this.http.get<ApiResponse<NotificationCount>>(`${this.baseUrl}/unread-count`);
  }

  markAsRead(id: string): Observable<ApiResponse> {
    return this.http.patch<ApiResponse>(`${this.baseUrl}/${id}/read`, {});
  }

  markAllAsRead(): Observable<ApiResponse<number>> {
    return this.http.post<ApiResponse<number>>(`${this.baseUrl}/mark-all-read`, {});
  }
}
