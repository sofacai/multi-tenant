export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  plan: {
    id: string;
    name: string;
  };
  adminEmail: string;
  usersCount: number;
  createdAt: string;
}

export interface TenantDetail {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  address?: string;
  phone?: string;
  email?: string;
  timezone?: string;
  plan: PlanInfo;
  subscription?: SubscriptionInfo;
  admin?: TenantAdmin;
  pendingAdmin?: PendingAdmin;
  usersCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TenantAdmin {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export interface PendingAdmin {
  invitationId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  expiresAt: string;
  isExpired: boolean;
  createdAt: string;
}

export interface PlanInfo {
  id: string;
  name: string;
  price: number;
  maxUsers: number;
  maxClients?: number;
  features?: string;
}

export interface SubscriptionInfo {
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
}

export enum TenantStatus {
  Active = 'Active',
  Inactive = 'Inactive',
  Suspended = 'Suspended',
  Unpaid = 'Unpaid',  // Impago
  PendingRegistration = 'PendingRegistration'  // Pendiente de registro
}

export interface CreateTenantRequest {
  name: string;
  slug: string;
  adminEmail: string;
  adminFirstName: string;
  adminLastName: string;
  planId: string;
  isTrialMonth?: boolean;
}

export interface UpdateTenantRequest {
  name: string;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  address?: string;
  phone?: string;
  email?: string;
}

export interface UpdateTenantStatusRequest {
  status: TenantStatus;
  reason?: string;
}

export interface ChangeTenantPlanRequest {
  newPlanId: string;
  reason?: string;
}

export interface TenantAuditLog {
  id: string;
  eventType: string;
  description: string;
  oldValue?: string;
  newValue?: string;
  reason?: string;
  performedByEmail?: string;
  createdAt: string;
}

export interface ChangeTenantAdminRequest {
  email: string;
  firstName: string;
  lastName: string;
}

export interface ResetAdminPasswordRequest {
  newPassword: string;
}
