using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Plans.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Plans.Queries.GetPlans;

public class GetPlansQueryHandler : IRequestHandler<GetPlansQuery, Result<List<PlanSummaryDto>>>
{
    private readonly IApplicationDbContext _context;

    public GetPlansQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result<List<PlanSummaryDto>>> Handle(GetPlansQuery request, CancellationToken cancellationToken)
    {
        var query = _context.Plans.AsQueryable();

        if (request.ActiveOnly == true)
        {
            query = query.Where(p => p.IsActive);
        }

        var plans = await query
            .OrderBy(p => p.Price)
            .Select(p => new PlanSummaryDto(
                p.Id,
                p.Name,
                p.Price,
                p.BillingPeriod,
                p.MaxUsers,
                p.MaxClients,
                p.IsActive,
                p.Subscriptions.Count(s => s.Status == SubscriptionStatus.Active)
            ))
            .ToListAsync(cancellationToken);

        return Result<List<PlanSummaryDto>>.Ok(plans);
    }
}
