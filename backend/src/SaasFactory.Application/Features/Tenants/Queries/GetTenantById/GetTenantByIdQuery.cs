using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Tenants.DTOs;

namespace SaasFactory.Application.Features.Tenants.Queries.GetTenantById;

public record GetTenantByIdQuery(Guid Id) : IRequest<Result<TenantDetailDto>>;
