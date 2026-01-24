export interface AdminDashboard {
  stats: DashboardStats;
  recentTenants: TenantActivity[];
  subscriptionsByPlan: SubscriptionsByPlan[];
  monthlyRevenue: MonthlyRevenue[];
}

export interface DashboardStats {
  totalTenants: number;
  activeTenants: number;
  inactiveTenants: number;
  suspendedTenants: number;
  totalUsers: number;
  monthlyRevenue: number;
  // Signup stats
  newTenantsThisMonth: number;
  newTenantsLastMonth: number;
  // Billing stats
  pendingInvoices: number;
  pendingAmount: number;
  overdueInvoices: number;
  overdueAmount: number;
  paidThisMonth: number;
  paidAmountThisMonth: number;
}

export interface TenantActivity {
  id: string;
  name: string;
  slug: string;
  status: string;
  planName: string;
  userCount: number;
  createdAt: string;
}

export interface SubscriptionsByPlan {
  planName: string;
  count: number;
  revenue: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
}
