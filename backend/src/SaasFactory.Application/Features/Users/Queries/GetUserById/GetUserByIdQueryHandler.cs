using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Users.DTOs;

namespace SaasFactory.Application.Features.Users.Queries.GetUserById;

public class GetUserByIdQueryHandler : IRequestHandler<GetUserByIdQuery, Result<UserDetailDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;

    public GetUserByIdQueryHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService)
    {
        _context = context;
        _currentTenantService = currentTenantService;
    }

    public async Task<Result<UserDetailDto>> Handle(GetUserByIdQuery request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result<UserDetailDto>.Fail("Tenant no identificado");
        }

        var user = await _context.Users
            .Where(u => u.Id == request.Id && u.TenantId == tenantId.Value)
            .Select(u => new UserDetailDto(
                u.Id,
                u.Email,
                u.FirstName,
                u.LastName,
                u.Role.ToString(),
                u.Status.ToString(),
                u.AvatarUrl,
                u.EmailVerified,
                u.LastLoginAt,
                u.CreatedAt,
                u.UpdatedAt
            ))
            .FirstOrDefaultAsync(cancellationToken);

        if (user == null)
        {
            return Result<UserDetailDto>.Fail("Usuario no encontrado");
        }

        return Result<UserDetailDto>.Ok(user);
    }
}
