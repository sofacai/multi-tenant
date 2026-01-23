using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Users.Commands.InviteUser;

public record InviteUserCommand(
    string Email,
    string FirstName,
    string LastName,
    UserRole Role
) : IRequest<Result<Guid>>;
