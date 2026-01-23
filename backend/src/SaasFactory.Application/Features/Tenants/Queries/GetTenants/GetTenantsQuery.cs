using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Tenants.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Tenants.Queries.GetTenants;

public record GetTenantsQuery(
    int Page = 1,
    int PageSize = 10,
    string? Search = null,
    TenantStatus? Status = null,
    string SortBy = "createdAt",
    string SortOrder = "desc"
) : IRequest<Result<PaginatedList<TenantListItemDto>>>;
