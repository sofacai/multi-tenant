using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Plans.DTOs;

namespace SaasFactory.Application.Features.Plans.Queries.GetPlanById;

public class GetPlanByIdQueryHandler : IRequestHandler<GetPlanByIdQuery, Result<PlanDto>>
{
    private readonly IApplicationDbContext _context;

    public GetPlanByIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result<PlanDto>> Handle(GetPlanByIdQuery request, CancellationToken cancellationToken)
    {
        var plan = await _context.Plans
            .Where(p => p.Id == request.Id)
            .Select(p => new PlanDto(
                p.Id,
                p.Name,
                p.Description,
                p.Price,
                p.Currency,
                p.BillingPeriod,
                p.MaxUsers,
                p.MaxClients,
                p.Features,
                p.IsActive,
                p.SortOrder,
                p.CreatedAt
            ))
            .FirstOrDefaultAsync(cancellationToken);

        if (plan == null)
        {
            return Result<PlanDto>.Fail("Plan no encontrado");
        }

        return Result<PlanDto>.Ok(plan);
    }
}
