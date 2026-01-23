using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Tenants.Commands.ChangeTenantPlan;

public record ChangeTenantPlanCommand(
    Guid TenantId,
    Guid NewPlanId,
    string? Reason
) : IRequest<Result>;
