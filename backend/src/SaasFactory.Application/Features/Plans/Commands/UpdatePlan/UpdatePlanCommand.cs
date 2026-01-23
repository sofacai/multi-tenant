using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Plans.Commands.UpdatePlan;

public record UpdatePlanCommand(
    Guid Id,
    string Name,
    string? Description,
    decimal Price,
    string Currency,
    string BillingPeriod,
    int MaxUsers,
    int? MaxClients,
    string? Features,
    int SortOrder,
    bool IsActive
) : IRequest<Result>;
