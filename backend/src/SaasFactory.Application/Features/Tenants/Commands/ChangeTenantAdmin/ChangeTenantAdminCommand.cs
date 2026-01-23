using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Tenants.Commands.ChangeTenantAdmin;

public record ChangeTenantAdminCommand(
    Guid TenantId,
    string Email,
    string FirstName,
    string LastName
) : IRequest<Result>;
