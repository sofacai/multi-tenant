using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Users.DTOs;

namespace SaasFactory.Application.Features.Invitations.Queries.GetInvitations;

public record GetInvitationsQuery(bool PendingOnly = true) : IRequest<Result<List<InvitationDto>>>;
