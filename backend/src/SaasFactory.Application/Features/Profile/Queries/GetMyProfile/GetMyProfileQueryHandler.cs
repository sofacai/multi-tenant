using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Profile.DTOs;

namespace SaasFactory.Application.Features.Profile.Queries.GetMyProfile;

public class GetMyProfileQueryHandler : IRequestHandler<GetMyProfileQuery, Result<ProfileDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetMyProfileQueryHandler(
        IApplicationDbContext context,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<ProfileDto>> Handle(GetMyProfileQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;
        if (!userId.HasValue)
        {
            return Result<ProfileDto>.Fail("Usuario no autenticado");
        }

        var profile = await _context.Users
            .Include(u => u.Tenant)
            .Where(u => u.Id == userId.Value)
            .Select(u => new ProfileDto(
                u.Id,
                u.Email,
                u.FirstName,
                u.LastName,
                u.AvatarUrl,
                u.Role.ToString(),
                u.EmailVerified,
                u.Tenant != null ? u.Tenant.Name : null,
                u.LastLoginAt,
                u.CreatedAt
            ))
            .FirstOrDefaultAsync(cancellationToken);

        if (profile == null)
        {
            return Result<ProfileDto>.Fail("Usuario no encontrado");
        }

        return Result<ProfileDto>.Ok(profile);
    }
}
