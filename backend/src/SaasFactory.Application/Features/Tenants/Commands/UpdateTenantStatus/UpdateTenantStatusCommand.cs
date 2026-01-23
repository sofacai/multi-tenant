using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Tenants.Commands.UpdateTenantStatus;

public record UpdateTenantStatusCommand(
    Guid Id,
    TenantStatus Status,
    string? Reason
) : IRequest<Result>;
