using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Dashboard.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Dashboard.Queries.GetAdminDashboard;

public class GetAdminDashboardQueryHandler : IRequestHandler<GetAdminDashboardQuery, Result<AdminDashboardDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;

    public GetAdminDashboardQueryHandler(
        IApplicationDbContext context,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
    }

    public async Task<Result<AdminDashboardDto>> Handle(GetAdminDashboardQuery request, CancellationToken cancellationToken)
    {
        var now = _dateTimeService.UtcNow;
        var thisMonthStart = new DateTime(now.Year, now.Month, 1);
        var lastMonthStart = thisMonthStart.AddMonths(-1);
        var lastMonthEnd = thisMonthStart.AddDays(-1);

        // Get stats
        var totalTenants = await _context.Tenants.CountAsync(cancellationToken);
        var activeTenants = await _context.Tenants.CountAsync(t => t.Status == TenantStatus.Active, cancellationToken);
        var inactiveTenants = await _context.Tenants.CountAsync(t => t.Status == TenantStatus.Inactive, cancellationToken);
        var suspendedTenants = await _context.Tenants.CountAsync(t => t.Status == TenantStatus.Suspended, cancellationToken);
        var totalUsers = await _context.Users.CountAsync(cancellationToken);

        // New tenants this month vs last month
        var newTenantsThisMonth = await _context.Tenants
            .CountAsync(t => t.CreatedAt >= thisMonthStart, cancellationToken);
        var newTenantsLastMonth = await _context.Tenants
            .CountAsync(t => t.CreatedAt >= lastMonthStart && t.CreatedAt < thisMonthStart, cancellationToken);

        // Invoice stats
        var pendingInvoices = await _context.Invoices
            .Where(i => i.Status == InvoiceStatus.Pending)
            .CountAsync(cancellationToken);
        var pendingAmount = await _context.Invoices
            .Where(i => i.Status == InvoiceStatus.Pending)
            .SumAsync(i => i.Amount, cancellationToken);

        var overdueInvoices = await _context.Invoices
            .Where(i => i.Status == InvoiceStatus.Overdue)
            .CountAsync(cancellationToken);
        var overdueAmount = await _context.Invoices
            .Where(i => i.Status == InvoiceStatus.Overdue)
            .SumAsync(i => i.Amount, cancellationToken);

        var paidThisMonth = await _context.Invoices
            .Where(i => i.Status == InvoiceStatus.Paid && i.PaidAt >= thisMonthStart)
            .CountAsync(cancellationToken);
        var paidAmountThisMonth = await _context.Invoices
            .Where(i => i.Status == InvoiceStatus.Paid && i.PaidAt >= thisMonthStart)
            .SumAsync(i => i.Amount, cancellationToken);

        // Calculate monthly revenue from active subscriptions
        var monthlyRevenue = await _context.Subscriptions
            .Where(s => s.Status == SubscriptionStatus.Active)
            .Join(_context.Plans,
                s => s.PlanId,
                p => p.Id,
                (s, p) => p.Price)
            .SumAsync(cancellationToken);

        var stats = new DashboardStatsDto(
            TotalTenants: totalTenants,
            ActiveTenants: activeTenants,
            InactiveTenants: inactiveTenants,
            SuspendedTenants: suspendedTenants,
            TotalUsers: totalUsers,
            MonthlyRevenue: monthlyRevenue,
            NewTenantsThisMonth: newTenantsThisMonth,
            NewTenantsLastMonth: newTenantsLastMonth,
            PendingInvoices: pendingInvoices,
            PendingAmount: pendingAmount,
            OverdueInvoices: overdueInvoices,
            OverdueAmount: overdueAmount,
            PaidThisMonth: paidThisMonth,
            PaidAmountThisMonth: paidAmountThisMonth
        );

        // Get recent tenants
        var recentTenants = await _context.Tenants
            .OrderByDescending(t => t.CreatedAt)
            .Take(5)
            .Select(t => new TenantActivityDto(
                t.Id,
                t.Name,
                t.Slug,
                t.Status.ToString(),
                t.Plan.Name,
                t.Users.Count,
                t.CreatedAt
            ))
            .ToListAsync(cancellationToken);

        // Subscriptions by plan - first get all, then filter in memory
        var allPlanStats = await _context.Plans
            .Select(p => new SubscriptionsByPlanDto(
                p.Name,
                p.Subscriptions.Count(s => s.Status == SubscriptionStatus.Active),
                p.Subscriptions.Count(s => s.Status == SubscriptionStatus.Active) * p.Price
            ))
            .ToListAsync(cancellationToken);

        var subscriptionsByPlan = allPlanStats
            .Where(x => x.Count > 0)
            .OrderByDescending(x => x.Count)
            .ToList();

        // Monthly revenue (last 6 months) - simplified
        var monthlyRevenueList = new List<MonthlyRevenueDto>();
        for (int i = 5; i >= 0; i--)
        {
            var month = now.AddMonths(-i);
            var monthName = month.ToString("MMM yyyy");
            monthlyRevenueList.Add(new MonthlyRevenueDto(monthName, monthlyRevenue));
        }

        var dashboard = new AdminDashboardDto(
            Stats: stats,
            RecentTenants: recentTenants,
            SubscriptionsByPlan: subscriptionsByPlan,
            MonthlyRevenue: monthlyRevenueList
        );

        return Result<AdminDashboardDto>.Ok(dashboard);
    }
}
