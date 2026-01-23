using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Auth.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Auth.Commands.RefreshToken;

public class RefreshTokenCommandHandler : IRequestHandler<RefreshTokenCommand, Result<LoginResponse>>
{
    private readonly IApplicationDbContext _context;
    private readonly ITokenService _tokenService;
    private readonly IDateTimeService _dateTimeService;

    public RefreshTokenCommandHandler(
        IApplicationDbContext context,
        ITokenService tokenService,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _tokenService = tokenService;
        _dateTimeService = dateTimeService;
    }

    public async Task<Result<LoginResponse>> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
    {
        // 1. Find tenant by slug
        var tenant = await _context.Tenants
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Slug == request.Slug, cancellationToken);

        if (tenant == null || tenant.Status != TenantStatus.Active)
        {
            return Result<LoginResponse>.Fail("Tenant no encontrado o inactivo");
        }

        // 2. Hash the refresh token to find it
        var hashedToken = HashToken(request.RefreshToken);

        // 3. Find the refresh token
        var storedToken = await _context.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt =>
                rt.Token == hashedToken &&
                rt.RevokedAt == null,
                cancellationToken);

        if (storedToken == null)
        {
            return Result<LoginResponse>.Fail("Token inválido");
        }

        if (storedToken.ExpiresAt < _dateTimeService.UtcNow)
        {
            return Result<LoginResponse>.Fail("Token expirado");
        }

        var user = storedToken.User;

        // 4. Verify user belongs to this tenant
        if (user.TenantId != tenant.Id)
        {
            return Result<LoginResponse>.Fail("Token inválido para este tenant");
        }

        if (user.Status != UserStatus.Active)
        {
            return Result<LoginResponse>.Fail("Usuario inactivo");
        }

        // 5. Revoke old token
        storedToken.RevokedAt = _dateTimeService.UtcNow;

        // 6. Generate new tokens
        var newAccessToken = _tokenService.GenerateAccessToken(user, tenant);
        var newRefreshToken = _tokenService.GenerateRefreshToken();

        var newRefreshTokenEntity = new Domain.Entities.RefreshToken
        {
            UserId = user.Id,
            Token = HashToken(newRefreshToken),
            ExpiresAt = _dateTimeService.UtcNow.AddDays(7),
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.RefreshTokens.Add(newRefreshTokenEntity);

        // Update old token to reference new one
        storedToken.ReplacedByToken = newRefreshTokenEntity.Token;

        await _context.SaveChangesAsync(cancellationToken);

        // 7. Build response
        var response = new LoginResponse(
            AccessToken: newAccessToken,
            RefreshToken: newRefreshToken,
            ExpiresIn: 1800,
            User: new UserDto(
                Id: user.Id,
                Email: user.Email,
                FirstName: user.FirstName,
                LastName: user.LastName,
                Role: user.Role.ToString(),
                Tenant: new TenantDto(tenant.Id, tenant.Name, tenant.Slug)
            )
        );

        return Result<LoginResponse>.Ok(response);
    }

    private static string HashToken(string token)
    {
        using var sha256 = System.Security.Cryptography.SHA256.Create();
        var bytes = System.Text.Encoding.UTF8.GetBytes(token);
        var hash = sha256.ComputeHash(bytes);
        return Convert.ToBase64String(hash);
    }
}
