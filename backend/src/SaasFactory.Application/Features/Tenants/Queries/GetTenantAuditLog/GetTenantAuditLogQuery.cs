using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Tenants.Queries.GetTenantAuditLog;

public record GetTenantAuditLogQuery(
    Guid TenantId,
    string? EventType = null,
    int Page = 1,
    int PageSize = 20
) : IRequest<Result<PaginatedList<TenantAuditLogDto>>>;

public record TenantAuditLogDto(
    Guid Id,
    string EventType,
    string Description,
    string? OldValue,
    string? NewValue,
    string? Reason,
    string? PerformedByEmail,
    DateTime CreatedAt
);
