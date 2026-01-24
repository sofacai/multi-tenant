using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Tenants.Commands.CreateTenant;

public record CreateTenantCommand(
    string Name,
    string Slug,
    string AdminEmail,
    string AdminFirstName,
    string AdminLastName,
    Guid PlanId,
    bool IsTrialMonth = false
) : IRequest<Result<CreateTenantResponse>>;

public record CreateTenantResponse(
    Guid Id,
    string Name,
    string Slug,
    string Status,
    bool AdminInvitationSent
);
