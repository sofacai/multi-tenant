using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Tenants.Commands.ResendAdminInvitation;

public record ResendAdminInvitationCommand(
    Guid TenantId,
    Guid InvitationId
) : IRequest<Result>;
