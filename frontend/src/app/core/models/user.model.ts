import { UserRole } from './auth.model';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  lastLoginAt?: string;
  createdAt: string;
  // Invitation-related fields (for pending users)
  invitationId?: string;
  invitationExpiresAt?: string;
  isInvitationExpired?: boolean;
}

export interface UserDetail {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  avatarUrl?: string;
  emailVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export enum UserStatus {
  Active = 'Active',
  Inactive = 'Inactive',
  Pending = 'Pending'
}

export interface InviteUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
}

export interface Invitation {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  expiresAt: string;
  isExpired: boolean;
  isAccepted: boolean;
  invitedByName?: string;
  createdAt: string;
}
