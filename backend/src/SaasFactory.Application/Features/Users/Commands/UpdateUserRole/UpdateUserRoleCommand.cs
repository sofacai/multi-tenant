using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Users.Commands.UpdateUserRole;

public record UpdateUserRoleCommand(
    Guid UserId,
    UserRole Role
) : IRequest<Result>;
