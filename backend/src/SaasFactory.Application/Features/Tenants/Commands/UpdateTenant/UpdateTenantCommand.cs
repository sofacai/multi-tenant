using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Tenants.Commands.UpdateTenant;

public record UpdateTenantCommand(
    Guid Id,
    string Name,
    string? LogoUrl,
    string? PrimaryColor,
    string? SecondaryColor,
    string? Address,
    string? Phone,
    string? Email
) : IRequest<Result>;
