using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Invitations.Commands.ResendInvitation;

public record ResendInvitationCommand(Guid InvitationId) : IRequest<Result>;
