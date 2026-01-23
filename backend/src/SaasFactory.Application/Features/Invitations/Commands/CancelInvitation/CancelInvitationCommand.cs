using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Invitations.Commands.CancelInvitation;

public record CancelInvitationCommand(Guid InvitationId) : IRequest<Result>;
