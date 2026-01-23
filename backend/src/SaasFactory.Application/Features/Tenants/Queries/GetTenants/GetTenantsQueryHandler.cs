using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Tenants.DTOs;

namespace SaasFactory.Application.Features.Tenants.Queries.GetTenants;

public class GetTenantsQueryHandler : IRequestHandler<GetTenantsQuery, Result<PaginatedList<TenantListItemDto>>>
{
    private readonly IApplicationDbContext _context;

    public GetTenantsQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result<PaginatedList<TenantListItemDto>>> Handle(GetTenantsQuery request, CancellationToken cancellationToken)
    {
        var query = _context.Tenants
            .Include(t => t.Plan)
            .Include(t => t.Users)
            .AsNoTracking();

        // Filter by search
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(t =>
                t.Name.ToLower().Contains(search) ||
                t.Slug.ToLower().Contains(search) ||
                (t.Email != null && t.Email.ToLower().Contains(search)));
        }

        // Filter by status
        if (request.Status.HasValue)
        {
            query = query.Where(t => t.Status == request.Status.Value);
        }

        // Sort
        query = request.SortBy.ToLower() switch
        {
            "name" => request.SortOrder.ToLower() == "asc"
                ? query.OrderBy(t => t.Name)
                : query.OrderByDescending(t => t.Name),
            "status" => request.SortOrder.ToLower() == "asc"
                ? query.OrderBy(t => t.Status)
                : query.OrderByDescending(t => t.Status),
            _ => request.SortOrder.ToLower() == "asc"
                ? query.OrderBy(t => t.CreatedAt)
                : query.OrderByDescending(t => t.CreatedAt)
        };

        // Project to DTO
        var projectedQuery = query.Select(t => new TenantListItemDto(
            t.Id,
            t.Name,
            t.Slug,
            t.Status,
            new PlanSummaryDto(t.Plan.Id, t.Plan.Name),
            t.Users.Where(u => u.Role == Domain.Enums.UserRole.Admin).Select(u => u.Email).FirstOrDefault() ?? "",
            t.Users.Count,
            t.CreatedAt
        ));

        var paginatedList = await PaginatedList<TenantListItemDto>.CreateAsync(
            projectedQuery,
            request.Page,
            request.PageSize,
            cancellationToken);

        return Result<PaginatedList<TenantListItemDto>>.Ok(paginatedList);
    }
}
