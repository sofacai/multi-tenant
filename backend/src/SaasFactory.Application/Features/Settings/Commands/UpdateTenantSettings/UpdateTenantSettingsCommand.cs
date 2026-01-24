using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Settings.Commands.UpdateTenantSettings;

public record UpdateTenantSettingsCommand(
    string Name,
    string? LogoUrl,
    string? PrimaryColor,
    string? SecondaryColor,
    string? Address,
    string? Phone,
    string? Email,
    string Timezone
) : IRequest<Result>;
