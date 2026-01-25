using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Plans.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Plans.Queries.GetPlanDetail;

public class GetPlanDetailQueryHandler : IRequestHandler<GetPlanDetailQuery, Result<PlanDetailDto>>
{
    private readonly IApplicationDbContext _context;

    public GetPlanDetailQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result<PlanDetailDto>> Handle(GetPlanDetailQuery request, CancellationToken cancellationToken)
    {
        var plan = await _context.Plans
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == request.PlanId, cancellationToken);

        if (plan == null)
        {
            return Result<PlanDetailDto>.Fail("Plan no encontrado");
        }

        // Get tenant statistics for this plan
        var tenants = await _context.Tenants
            .AsNoTracking()
            .Where(t => t.PlanId == request.PlanId)
            .Select(t => new { t.Status, t.CreatedAt })
            .ToListAsync(cancellationToken);

        var totalTenants = tenants.Count;
        var activeTenants = tenants.Count(t => t.Status == TenantStatus.Active);
        var inactiveTenants = tenants.Count(t => t.Status == TenantStatus.Inactive);
        var suspendedTenants = tenants.Count(t => t.Status == TenantStatus.Suspended || t.Status == TenantStatus.Unpaid);
        var pendingTenants = tenants.Count(t => t.Status == TenantStatus.PendingRegistration);

        // Calculate monthly growth for the last 6 months
        var sixMonthsAgo = DateTime.UtcNow.AddMonths(-6);
        var monthlyGrowth = tenants
            .Where(t => t.CreatedAt >= sixMonthsAgo)
            .GroupBy(t => new { t.CreatedAt.Year, t.CreatedAt.Month })
            .Select(g => new MonthlyGrowthDto(
                GetMonthName(g.Key.Month),
                g.Key.Year,
                g.Count()
            ))
            .OrderBy(m => m.Year)
            .ThenBy(m => GetMonthOrder(m.Month))
            .ToList();

        // Fill missing months with 0
        var completeMonthlyGrowth = GetCompleteMonthlyGrowth(monthlyGrowth);

        var statistics = new PlanStatisticsDto(
            totalTenants,
            activeTenants,
            inactiveTenants,
            suspendedTenants,
            pendingTenants,
            completeMonthlyGrowth
        );

        var result = new PlanDetailDto(
            plan.Id,
            plan.Name,
            plan.Description,
            plan.Price,
            plan.Currency,
            plan.BillingPeriod,
            plan.MaxUsers,
            plan.MaxClients,
            plan.Features,
            plan.IsActive,
            plan.SortOrder,
            plan.CreatedAt,
            statistics
        );

        return Result<PlanDetailDto>.Ok(result);
    }

    private static string GetMonthName(int month)
    {
        return month switch
        {
            1 => "Ene",
            2 => "Feb",
            3 => "Mar",
            4 => "Abr",
            5 => "May",
            6 => "Jun",
            7 => "Jul",
            8 => "Ago",
            9 => "Sep",
            10 => "Oct",
            11 => "Nov",
            12 => "Dic",
            _ => ""
        };
    }

    private static int GetMonthOrder(string monthName)
    {
        return monthName switch
        {
            "Ene" => 1,
            "Feb" => 2,
            "Mar" => 3,
            "Abr" => 4,
            "May" => 5,
            "Jun" => 6,
            "Jul" => 7,
            "Ago" => 8,
            "Sep" => 9,
            "Oct" => 10,
            "Nov" => 11,
            "Dic" => 12,
            _ => 0
        };
    }

    private static List<MonthlyGrowthDto> GetCompleteMonthlyGrowth(List<MonthlyGrowthDto> existingData)
    {
        var result = new List<MonthlyGrowthDto>();
        var now = DateTime.UtcNow;

        for (int i = 5; i >= 0; i--)
        {
            var date = now.AddMonths(-i);
            var monthName = GetMonthName(date.Month);
            var year = date.Year;

            var existing = existingData.FirstOrDefault(m => m.Month == monthName && m.Year == year);
            if (existing != null)
            {
                result.Add(existing);
            }
            else
            {
                result.Add(new MonthlyGrowthDto(monthName, year, 0));
            }
        }

        return result;
    }
}
