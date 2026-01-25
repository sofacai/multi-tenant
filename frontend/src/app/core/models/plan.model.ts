export interface Plan {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  billingPeriod: string;
  maxUsers: number;
  maxClients?: number;
  features?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface PlanSummary {
  id: string;
  name: string;
  price: number;
  billingPeriod: string;
  maxUsers: number;
  maxClients?: number;
  isActive: boolean;
  activeSubscriptions: number;
}

export interface CreatePlanRequest {
  name: string;
  description?: string;
  price: number;
  currency: string;
  billingPeriod: string;
  maxUsers: number;
  maxClients?: number;
  features?: string;
  sortOrder: number;
}

export interface UpdatePlanRequest extends CreatePlanRequest {
  isActive: boolean;
}

export interface PlanDetail {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  billingPeriod: string;
  maxUsers: number;
  maxClients?: number;
  features?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  statistics: PlanStatistics;
}

export interface PlanStatistics {
  totalTenants: number;
  activeTenants: number;
  inactiveTenants: number;
  suspendedTenants: number;
  pendingTenants: number;
  monthlyGrowth: MonthlyGrowth[];
}

export interface MonthlyGrowth {
  month: string;
  year: number;
  newTenants: number;
}
