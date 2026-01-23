using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Users.Commands.UpdateUser;

public record UpdateUserCommand(
    Guid Id,
    string FirstName,
    string LastName
) : IRequest<Result>;
