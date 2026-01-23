using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Tenants.Queries.GetTenantAuditLog;

public class GetTenantAuditLogQueryHandler : IRequestHandler<GetTenantAuditLogQuery, Result<PaginatedList<TenantAuditLogDto>>>
{
    private readonly IApplicationDbContext _context;

    public GetTenantAuditLogQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result<PaginatedList<TenantAuditLogDto>>> Handle(
        GetTenantAuditLogQuery request,
        CancellationToken cancellationToken)
    {
        // Verificar que el tenant existe
        var tenantExists = await _context.Tenants
            .AnyAsync(t => t.Id == request.TenantId, cancellationToken);

        if (!tenantExists)
        {
            return Result<PaginatedList<TenantAuditLogDto>>.Fail("Tenant no encontrado");
        }

        var query = _context.TenantAuditLogs
            .Where(l => l.TenantId == request.TenantId)
            .AsQueryable();

        // Filtrar por tipo de evento si se especifica
        if (!string.IsNullOrEmpty(request.EventType))
        {
            query = query.Where(l => l.EventType == request.EventType);
        }

        // Ordenar por fecha descendente (más reciente primero)
        query = query.OrderByDescending(l => l.CreatedAt);

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(l => new TenantAuditLogDto(
                l.Id,
                l.EventType,
                l.Description,
                l.OldValue,
                l.NewValue,
                l.Reason,
                l.PerformedByEmail,
                l.CreatedAt
            ))
            .ToListAsync(cancellationToken);

        var result = new PaginatedList<TenantAuditLogDto>(
            items,
            totalCount,
            request.Page,
            request.PageSize
        );

        return Result<PaginatedList<TenantAuditLogDto>>.Ok(result);
    }
}
