using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Users.Commands.DeleteUser;

public record DeleteUserCommand(Guid UserId) : IRequest<Result>;
