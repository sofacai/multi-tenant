using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Plans.Commands.CreatePlan;

public record CreatePlanCommand(
    string Name,
    string? Description,
    decimal Price,
    string Currency,
    string BillingPeriod,
    int MaxUsers,
    int? MaxClients,
    string? Features,
    int SortOrder
) : IRequest<Result<Guid>>;
