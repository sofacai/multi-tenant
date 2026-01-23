using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Users.Commands.UpdateUserStatus;

public record UpdateUserStatusCommand(
    Guid UserId,
    UserStatus Status
) : IRequest<Result>;
