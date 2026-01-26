import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService, NotificationService, SettingsService } from '../../../core/services';
import { Notification } from '../../../core/models';

interface NavItem {
  icon: string;
  label: string;
  route: string | string[];
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="layout" [class.collapsed]="collapsed()" [class.sidebar-open]="sidebarOpen()">
      <!-- Mobile Header Bar -->
      <div class="mobile-header">
        <button class="mobile-menu-btn" (click)="toggleSidebar()">
          <mat-icon>menu</mat-icon>
        </button>
        <div class="mobile-brand">
          <mat-icon>hexagon</mat-icon>
          <span>{{ tenantName }}</span>
        </div>
        <button class="mobile-notif-btn" (click)="goNotifications()">
          @if (unreadCount > 0) {
            <span class="mobile-notif-dot"></span>
          }
          <mat-icon>notifications</mat-icon>
        </button>
      </div>

      <!-- Mobile Backdrop -->
      @if (sidebarOpen()) {
        <div class="mobile-backdrop" (click)="closeSidebar()"></div>
      }

      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="brand">
            <div class="brand-logo">
              <mat-icon>hexagon</mat-icon>
            </div>
            <span class="brand-name">{{ tenantName }}</span>
          </div>
          <button class="toggle-btn desktop-only" (click)="toggle()">
            <mat-icon>{{ collapsed() ? 'chevron_right' : 'chevron_left' }}</mat-icon>
          </button>
          <button class="toggle-btn mobile-only" (click)="closeSidebar()">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <div class="sidebar-menu">
          @for (group of navGroups; track group.title) {
            @if (group.title) {
              <div class="menu-label">{{ group.title }}</div>
            }
            <ul class="menu-list">
              @for (item of group.items; track item.route) {
                <li>
                  <a [routerLink]="item.route"
                     routerLinkActive="active"
                     class="menu-item"
                     [title]="collapsed() ? item.label : ''"
                     (click)="onNavClick()">
                    <mat-icon>{{ item.icon }}</mat-icon>
                    <span class="menu-text">{{ item.label }}</span>
                  </a>
                </li>
              }
            </ul>
          }
        </div>

        <div class="sidebar-footer">
          <div class="user-card">
            <a class="user-profile" [routerLink]="getProfileRoute()">
              <div class="user-avatar">{{ getInitials() }}</div>
              <div class="user-info">
                <span class="user-name">{{ auth.currentUser?.firstName }}</span>
                <span class="user-role">{{ getRole() }}</span>
              </div>
            </a>
            <button class="logout-icon" (click)="auth.logout()" title="Cerrar sesion">
              <mat-icon>logout</mat-icon>
            </button>
          </div>
        </div>
      </aside>

      <!-- Main -->
      <div class="main">
        <!-- Content with integrated header -->
        <main class="content">
          <!-- Notifications positioned in top-right -->
          <div class="content-header-actions">
            <button class="header-btn"
                    [matMenuTriggerFor]="notifMenu"
                    (menuOpened)="loadNotifications()">
              <mat-icon [matBadge]="unreadCount"
                        matBadgeColor="warn"
                        matBadgeSize="small"
                        [matBadgeHidden]="unreadCount === 0">
                notifications
              </mat-icon>
            </button>

            <mat-menu #notifMenu="matMenu" class="notif-dropdown">
              <div class="notif-header" (click)="$event.stopPropagation()">
                <span>Notificaciones</span>
                @if (unreadCount > 0) {
                  <button class="mark-btn" (click)="markAllRead($event)">Marcar leidas</button>
                }
              </div>
              <div class="notif-body" (click)="$event.stopPropagation()">
                @if (loadingNotif) {
                  <div class="notif-loading"><mat-spinner diameter="24"></mat-spinner></div>
                } @else if (notifications.length === 0) {
                  <div class="notif-empty">
                    <mat-icon>notifications_none</mat-icon>
                    <span>Sin notificaciones</span>
                  </div>
                } @else {
                  @for (n of notifications; track n.id) {
                    <div class="notif-item" [class.unread]="!n.isRead" (click)="readNotif(n, $event)">
                      <div class="notif-dot"></div>
                      <div class="notif-content">
                        <strong>{{ n.title }}</strong>
                        <p>{{ n.message }}</p>
                        <small>{{ n.createdAt | date:'short' }}</small>
                      </div>
                    </div>
                  }
                }
              </div>
              <div class="notif-footer">
                <button mat-button color="primary" (click)="goNotifications()">Ver todas</button>
              </div>
            </mat-menu>
          </div>

          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .layout {
      display: flex;
      min-height: 100vh;
    }

    /* ===== SIDEBAR ===== */
    .sidebar {
      width: var(--sidebar-width);
      background: var(--sidebar-bg);
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      z-index: 100;
      transition: var(--transition);
      overflow: hidden;
    }

    .collapsed .sidebar {
      width: var(--sidebar-collapsed);
    }

    .sidebar-header {
      padding: var(--space-4) var(--space-4);
      border-bottom: 1px solid var(--sidebar-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 64px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex: 1;
      min-width: 0;
      overflow: hidden;
    }

    .toggle-btn {
      width: 32px;
      height: 32px;
      border: none;
      background: var(--sidebar-hover);
      border-radius: var(--radius-sm);
      color: var(--sidebar-text);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      flex-shrink: 0;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
      }
    }

    .collapsed .toggle-btn {
      margin: 0 auto;
    }

    .collapsed .sidebar-header {
      justify-content: center;
      padding: var(--space-4) var(--space-2);
    }

    .collapsed .brand {
      display: none;
    }

    .brand-logo {
      width: 42px;
      height: 42px;
      background: linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      mat-icon {
        color: white;
        font-size: 24px;
        width: 24px;
        height: 24px;
      }
    }

    .brand-name {
      font-size: 1.125rem;
      font-weight: 600;
      color: white;
      white-space: nowrap;
      transition: var(--transition);
    }

    .collapsed .brand-name {
      opacity: 0;
      width: 0;
    }

    /* Menu */
    .sidebar-menu {
      flex: 1;
      padding: var(--space-4) var(--space-3);
      overflow-y: auto;
      overflow-x: hidden;
    }

    .menu-label {
      padding: var(--space-3) var(--space-3);
      font-size: 0.6875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--sidebar-text);
      opacity: 0.5;
      margin-top: var(--space-4);
      white-space: nowrap;

      &:first-child { margin-top: 0; }
    }

    .collapsed .menu-label {
      opacity: 0;
      height: 0;
      padding: 0;
      margin: 0;
    }

    .menu-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .menu-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: 11px var(--space-3);
      margin: 2px 0;
      border-radius: var(--radius-md);
      color: var(--sidebar-text);
      text-decoration: none;
      transition: var(--transition);
      white-space: nowrap;

      mat-icon {
        font-size: 22px;
        width: 22px;
        height: 22px;
        flex-shrink: 0;
        transition: var(--transition);
      }

      .menu-text {
        font-size: 0.9375rem;
        font-weight: 400;
        transition: var(--transition);
      }

      &:hover {
        background: var(--sidebar-hover);
        color: var(--sidebar-text-active);
      }

      &.active {
        background: var(--sidebar-active);
        color: var(--primary);

        mat-icon { color: var(--primary); }
        .menu-text { font-weight: 500; }
      }
    }

    .collapsed .menu-item {
      justify-content: center;
      padding: 12px;

      .menu-text {
        opacity: 0;
        width: 0;
      }
    }

    /* Sidebar Footer */
    .sidebar-footer {
      padding: var(--space-4);
      border-top: 1px solid var(--sidebar-border);
    }

    .user-card {
      display: flex;
      align-items: center;
      padding: var(--space-3);
      border-radius: var(--radius-md);
      border: 1px solid var(--sidebar-border);
      background: transparent;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex: 1;
      min-width: 0;
      text-decoration: none;
      padding: 4px;
      border-radius: var(--radius-sm);
      transition: var(--transition);
      color: inherit;

      &:hover {
        background: var(--sidebar-hover);
      }
    }

    a.user-profile {
      cursor: pointer;

      &:hover {
        background: var(--sidebar-hover);
      }
    }

    .user-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 0.8125rem;
      font-weight: 600;
      flex-shrink: 0;
    }

    .user-info {
      flex: 1;
      min-width: 0;
      overflow: hidden;

      .user-name {
        display: block;
        font-size: 0.8125rem;
        font-weight: 500;
        color: white;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }

      .user-role {
        display: block;
        font-size: 0.6875rem;
        color: var(--sidebar-text);
      }
    }

    .logout-icon {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      border-radius: var(--radius-sm);
      color: var(--sidebar-text);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      flex-shrink: 0;
      margin-left: var(--space-2);

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      &:hover {
        background: rgba(239, 68, 68, 0.15);
        color: var(--danger);
      }
    }

    .collapsed .user-info {
      display: none;
    }

    .collapsed .user-card {
      flex-direction: column;
      gap: var(--space-2);
      padding: var(--space-2);
    }

    .collapsed .user-profile {
      padding: 4px;
    }

    .collapsed .logout-icon {
      margin-left: 0;
    }

    /* ===== MAIN ===== */
    .main {
      flex: 1;
      margin-left: var(--sidebar-width);
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      transition: margin-left 0.2s ease;
      width: calc(100% - var(--sidebar-width));
    }

    .collapsed .main {
      margin-left: var(--sidebar-collapsed);
      width: calc(100% - var(--sidebar-collapsed));
    }

    /* Content */
    .content {
      flex: 1;
      padding: var(--space-5);
      overflow-x: hidden;
      position: relative;
    }

    /* Content Header Actions - positioned to align with page title */
    .content-header-actions {
      position: absolute;
      top: var(--space-5);
      right: var(--space-5);
      display: flex;
      align-items: center;
      gap: var(--space-2);
      z-index: 10;
    }

    .header-btn {
      width: 36px;
      height: 36px;
      border: none;
      background: var(--bg-card);
      border-radius: 50%;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      box-shadow: var(--shadow-sm);
      border: 1px solid var(--border-color);

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }

      &:hover {
        color: var(--primary);
        border-color: var(--primary);
      }
    }

    /* ===== NOTIFICATIONS ===== */
    ::ng-deep .notif-dropdown {
      width: 360px;
      max-width: 95vw;
      border-radius: var(--radius-lg) !important;
      box-shadow: var(--shadow-lg) !important;
      border: 1px solid var(--border-color);
      overflow: hidden;

      .mat-mdc-menu-content {
        padding: 0 !important;
      }
    }

    .notif-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-4);
      background: var(--bg-input);
      border-bottom: 1px solid var(--border-light);

      span {
        font-weight: 600;
        font-size: 0.875rem;
        color: var(--text-dark);
      }
    }

    .mark-btn {
      background: none;
      border: none;
      color: var(--primary);
      font-size: 0.75rem;
      font-weight: 500;
      cursor: pointer;
      padding: 4px 10px;
      border-radius: 20px;
      transition: var(--transition);

      &:hover {
        background: var(--primary-light);
      }
    }

    .notif-body {
      max-height: 320px;
      overflow-y: auto;
    }

    .notif-loading, .notif-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-8) var(--space-4);
      color: var(--text-muted);
      gap: var(--space-2);

      mat-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
        opacity: 0.3;
        color: var(--text-light);
      }

      span {
        font-size: 0.8125rem;
      }
    }

    .notif-item {
      display: flex;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-4);
      cursor: pointer;
      transition: var(--transition);
      border-bottom: 1px solid var(--border-light);

      &:hover { background: var(--bg-hover); }
      &:last-child { border-bottom: none; }

      &.unread {
        background: rgba(91, 107, 255, 0.03);
        .notif-dot {
          opacity: 1;
          background: var(--primary);
        }
      }
    }

    .notif-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--border-color);
      margin-top: 5px;
      flex-shrink: 0;
    }

    .notif-content {
      flex: 1;
      min-width: 0;

      strong {
        display: block;
        font-size: 0.8125rem;
        font-weight: 500;
        color: var(--text-dark);
        margin-bottom: 2px;
        line-height: 1.3;
      }

      p {
        margin: 0 0 4px 0;
        font-size: 0.75rem;
        color: var(--text-muted);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        line-height: 1.4;
      }

      small {
        font-size: 0.6875rem;
        color: var(--text-light);
      }
    }

    .notif-footer {
      padding: var(--space-2);
      border-top: 1px solid var(--border-light);
      text-align: center;
      background: var(--bg-input);

      button {
        font-size: 0.8125rem !important;
        font-weight: 500;
      }
    }

    /* ===== MOBILE HEADER ===== */
    .mobile-header {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 56px;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border-light);
      z-index: 99;
      align-items: center;
      justify-content: space-between;
      padding: 0 var(--space-3);
    }

    .mobile-menu-btn,
    .mobile-notif-btn {
      width: 40px;
      height: 40px;
      border: none;
      background: transparent;
      border-radius: var(--radius-md);
      color: var(--text-dark);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      position: relative;

      mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
      }

      &:hover {
        background: var(--bg-hover);
      }
    }

    .mobile-brand {
      display: flex;
      align-items: center;
      gap: var(--space-2);

      mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
        color: var(--primary);
      }

      span {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text-dark);
        max-width: 150px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .mobile-notif-dot {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 8px;
      height: 8px;
      background: var(--danger);
      border-radius: 50%;
      border: 2px solid var(--bg-card);
    }

    /* Mobile Backdrop */
    .mobile-backdrop {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 150;
      animation: fadeIn 0.2s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    /* Desktop/Mobile toggle visibility */
    .desktop-only {
      display: flex;
    }

    .mobile-only {
      display: none;
    }

    /* ===== RESPONSIVE ===== */
    @media (max-width: 1024px) {
      .mobile-header {
        display: flex;
      }

      .mobile-backdrop {
        display: block;
      }

      .desktop-only {
        display: none;
      }

      .mobile-only {
        display: flex;
      }

      .sidebar {
        transform: translateX(-100%);
        z-index: 200;
      }

      .layout.sidebar-open .sidebar {
        transform: translateX(0);
      }

      .main, .collapsed .main {
        margin-left: 0;
        width: 100%;
      }

      .content {
        padding: var(--space-4);
        padding-top: calc(56px + var(--space-4));
      }

      .content-header-actions {
        display: none;
      }
    }

    @media (max-width: 768px) {
      .content {
        padding: var(--space-3);
        padding-top: calc(56px + var(--space-3));
      }
    }

  `]
})
export class LayoutComponent implements OnInit {
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notifService = inject(NotificationService);
  private settingsService = inject(SettingsService);

  collapsed = signal(false);
  sidebarOpen = signal(false);
  unreadCount = 0;
  slug = '';
  tenantName = 'SaaS Factory';
  notifications: Notification[] = [];
  loadingNotif = false;
  navGroups: NavGroup[] = [];

  ngOnInit(): void {
    // Intentar obtener el slug de múltiples fuentes
    this.slug = this.route.snapshot.paramMap.get('slug')
      || this.route.parent?.snapshot.paramMap.get('slug')
      || this.route.parent?.parent?.snapshot.paramMap.get('slug')
      || this.auth.tenantSlug
      || '';

    // También extraer del URL actual si no se encontró
    if (!this.slug && !this.auth.isSuperAdmin) {
      const urlParts = this.router.url.split('/').filter(p => p);
      if (urlParts.length > 0 && urlParts[0] !== 'spradmin') {
        this.slug = urlParts[0];
      }
    }

    this.buildNav();
    this.loadUnread();

    if (!this.auth.isSuperAdmin) {
      this.loadSettings();
    }
  }

  buildNav(): void {
    if (this.auth.isSuperAdmin) {
      this.navGroups = [
        {
          items: [
            { icon: 'space_dashboard', label: 'Dashboard', route: '/spradmin/dashboard' }
          ]
        },
        {
          title: 'Gestion',
          items: [
            { icon: 'apartment', label: 'Tenants', route: '/spradmin/tenants' },
            { icon: 'payments', label: 'Planes', route: '/spradmin/plans' },
            { icon: 'receipt_long', label: 'Facturacion', route: '/spradmin/invoices' }
          ]
        }
      ];
    } else {
      this.navGroups = [
        {
          items: [
            { icon: 'space_dashboard', label: 'Dashboard', route: ['/', this.slug, 'dashboard'] }
          ]
        }
      ];

      if (this.auth.isAdmin) {
        this.navGroups.push({
          title: 'Administracion',
          items: [
            { icon: 'group', label: 'Usuarios', route: ['/', this.slug, 'users'] },
            { icon: 'storefront', label: 'Mi Negocio', route: ['/', this.slug, 'settings'] }
          ]
        });
      }

      this.navGroups.push({
        title: 'Cuenta',
        items: [
          { icon: 'account_circle', label: 'Mi Perfil', route: ['/', this.slug, 'profile'] }
        ]
      });
    }
  }

  toggle(): void {
    this.collapsed.update(v => !v);
  }

  toggleSidebar(): void {
    this.sidebarOpen.update(v => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  onNavClick(): void {
    // Close sidebar on mobile when navigating
    if (window.innerWidth <= 1024) {
      this.closeSidebar();
    }
  }

  getInitials(): string {
    const f = this.auth.currentUser?.firstName?.[0] || '';
    const l = this.auth.currentUser?.lastName?.[0] || '';
    return (f + l).toUpperCase() || 'U';
  }

  getRole(): string {
    if (this.auth.isSuperAdmin) return 'Super Admin';
    if (this.auth.isAdmin) return 'Admin';
    return 'Usuario';
  }

  getProfileRoute(): string[] {
    if (this.auth.isSuperAdmin) {
      return ['/spradmin/profile'];
    }
    const slug = this.slug || this.auth.tenantSlug || '';
    if (slug) {
      return ['/', slug, 'profile'];
    }
    return ['/'];
  }

  loadSettings(): void {
    this.settingsService.getSettings().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.tenantName = res.data.name || 'Mi Negocio';
        }
      }
    });
  }

  loadUnread(): void {
    this.notifService.getUnreadCount().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.unreadCount = res.data.unreadCount;
        }
      }
    });
  }

  loadNotifications(): void {
    this.loadingNotif = true;
    this.notifService.getNotifications(1, 5).subscribe({
      next: (res) => {
        this.loadingNotif = false;
        if (res.success && res.data) {
          this.notifications = res.data.items;
        }
      },
      error: () => this.loadingNotif = false
    });
  }

  readNotif(n: Notification, e: Event): void {
    e.stopPropagation();
    if (!n.isRead) {
      this.notifService.markAsRead(n.id).subscribe({
        next: () => {
          n.isRead = true;
          this.unreadCount = Math.max(0, this.unreadCount - 1);
        }
      });
    }
  }

  markAllRead(e: Event): void {
    e.stopPropagation();
    this.notifService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.forEach(n => n.isRead = true);
        this.unreadCount = 0;
      }
    });
  }

  goNotifications(): void {
    if (this.auth.isSuperAdmin) {
      this.router.navigate(['/spradmin/notifications']);
    } else if (this.slug) {
      this.router.navigate(['/', this.slug, 'notifications']);
    }
  }
}
