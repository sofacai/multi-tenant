namespace SaasFactory.Application.Features.Dashboard.DTOs;

public record AdminDashboardDto(
    DashboardStatsDto Stats,
    List<TenantActivityDto> RecentTenants,
    List<SubscriptionsByPlanDto> SubscriptionsByPlan,
    List<MonthlyRevenueDto> MonthlyRevenue
);

public record DashboardStatsDto(
    int TotalTenants,
    int ActiveTenants,
    int InactiveTenants,
    int SuspendedTenants,
    int TotalUsers,
    decimal MonthlyRevenue,
    // New signup stats
    int NewTenantsThisMonth,
    int NewTenantsLastMonth,
    // Billing stats
    int PendingInvoices,
    decimal PendingAmount,
    int OverdueInvoices,
    decimal OverdueAmount,
    int PaidThisMonth,
    decimal PaidAmountThisMonth
);

public record TenantActivityDto(
    Guid Id,
    string Name,
    string Slug,
    string Status,
    string PlanName,
    int UserCount,
    DateTime CreatedAt
);

public record SubscriptionsByPlanDto(
    string PlanName,
    int Count,
    decimal Revenue
);

public record MonthlyRevenueDto(
    string Month,
    decimal Revenue
);
