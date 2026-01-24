import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { StorageService } from './storage.service';
import {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  UserInfo,
  UserRole,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private storage = inject(StorageService);

  private currentUserSubject = new BehaviorSubject<UserInfo | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  private currentSlug: string | null = null;

  constructor() {
    const user = this.storage.getUser<UserInfo>();
    if (user) {
      this.currentUserSubject.next(user);
    }
    this.currentSlug = this.storage.get<string>('tenant_slug');
  }

  get currentUser(): UserInfo | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return this.storage.isAuthenticated();
  }

  get isSuperAdmin(): boolean {
    return this.currentUser?.role === UserRole.SuperAdmin;
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === UserRole.Admin || this.isSuperAdmin;
  }

  get tenantSlug(): string | null {
    return this.currentSlug;
  }

  // Login for tenant users (requires slug)
  login(request: LoginRequest, slug: string): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${environment.apiUrl}/${slug}/auth/login`, request)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.handleLoginSuccess(response.data, slug);
          }
        })
      );
  }

  // Login for SuperAdmin (no slug required)
  loginSuperAdmin(request: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${environment.apiUrl}/admin/auth/login`, request)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.handleLoginSuccess(response.data, null);
          }
        })
      );
  }

  private handleLoginSuccess(data: LoginResponse, slug: string | null): void {
    this.storage.setAccessToken(data.accessToken);
    this.storage.setRefreshToken(data.refreshToken);
    this.storage.setUser(data.user);
    this.currentUserSubject.next(data.user);
    this.currentSlug = slug;
    if (slug) {
      this.storage.set('tenant_slug', slug);
    } else {
      this.storage.remove('tenant_slug');
    }
  }

  register(slug: string, token: string, request: RegisterRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${environment.apiUrl}/${slug}/auth/register/${token}`, request)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.handleLoginSuccess(response.data, slug);
          }
        })
      );
  }

  refreshToken(): Observable<ApiResponse<LoginResponse>> {
    const refreshToken = this.storage.getRefreshToken();
    const slug = this.currentSlug;

    // Use appropriate endpoint based on whether we have a slug
    const url = slug
      ? `${environment.apiUrl}/${slug}/auth/refresh-token`
      : `${environment.apiUrl}/admin/auth/refresh-token`;

    return this.http.post<ApiResponse<LoginResponse>>(url, { refreshToken })
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.storage.setAccessToken(response.data.accessToken);
            this.storage.setRefreshToken(response.data.refreshToken);
            this.storage.setUser(response.data.user);
            this.currentUserSubject.next(response.data.user);
          }
        })
      );
  }

  forgotPassword(slug: string, request: ForgotPasswordRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiUrl}/${slug}/auth/forgot-password`, request);
  }

  resetPassword(slug: string, request: ResetPasswordRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${environment.apiUrl}/${slug}/auth/reset-password`, request);
  }

  googleLogin(slug: string, idToken: string, invitationToken?: string): Observable<ApiResponse<LoginResponse>> {
    const body = { idToken, invitationToken };
    return this.http.post<ApiResponse<LoginResponse>>(`${environment.apiUrl}/${slug}/auth/google`, body)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.handleLoginSuccess(response.data, slug);
          }
        })
      );
  }

  logout(): void {
    const wasSuperAdmin = this.isSuperAdmin;
    const slug = this.currentSlug;

    this.storage.clearAuth();
    this.storage.remove('tenant_slug');
    this.currentUserSubject.next(null);
    this.currentSlug = null;

    // Redirect based on user type
    if (wasSuperAdmin) {
      this.router.navigate(['/spradmin/login']);
    } else if (slug) {
      this.router.navigate(['/', slug, 'login']);
    } else {
      this.router.navigate(['/spradmin/login']);
    }
  }

  // Get login URL for current context
  getLoginUrl(): string {
    if (this.currentSlug) {
      return `/${this.currentSlug}/login`;
    }
    return '/spradmin/login';
  }

  // Get dashboard URL for current user
  getDashboardUrl(): string {
    if (this.isSuperAdmin) {
      return '/spradmin/dashboard';
    }
    if (this.currentSlug) {
      return `/${this.currentSlug}/dashboard`;
    }
    return '/spradmin/dashboard';
  }
}
