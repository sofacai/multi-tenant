using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Users.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Users.Queries.GetUsers;

public record GetUsersQuery(
    int Page = 1,
    int PageSize = 10,
    string? Search = null,
    UserStatus? Status = null,
    UserRole? Role = null
) : IRequest<Result<PaginatedList<UserDto>>>;
