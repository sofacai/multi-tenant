using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Users.DTOs;

namespace SaasFactory.Application.Features.Users.Queries.GetUserById;

public record GetUserByIdQuery(Guid Id) : IRequest<Result<UserDetailDto>>;
