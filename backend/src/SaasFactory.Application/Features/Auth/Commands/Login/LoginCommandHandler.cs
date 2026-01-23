using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Auth.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Auth.Commands.Login;

public class LoginCommandHandler : IRequestHandler<LoginCommand, Result<LoginResponse>>
{
    private readonly IApplicationDbContext _context;
    private readonly ITokenService _tokenService;
    private readonly IDateTimeService _dateTimeService;

    public LoginCommandHandler(
        IApplicationDbContext context,
        ITokenService tokenService,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _tokenService = tokenService;
        _dateTimeService = dateTimeService;
    }

    public async Task<Result<LoginResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        // 1. Find tenant by slug
        var tenant = await _context.Tenants
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Slug == request.Slug, cancellationToken);

        if (tenant == null)
        {
            return Result<LoginResponse>.Fail("Tenant no encontrado");
        }

        if (tenant.Status != TenantStatus.Active)
        {
            return Result<LoginResponse>.Fail("El tenant está inactivo o suspendido");
        }

        // 2. Find user by email in this tenant
        var user = await _context.Users
            .FirstOrDefaultAsync(u =>
                u.TenantId == tenant.Id &&
                u.Email.ToLower() == request.Email.ToLower(),
                cancellationToken);

        if (user == null)
        {
            return Result<LoginResponse>.Fail("Credenciales inválidas");
        }

        // 3. Verify password
        if (!VerifyPassword(request.Password, user.PasswordHash))
        {
            return Result<LoginResponse>.Fail("Credenciales inválidas");
        }

        // 4. Check user status
        if (user.Status != UserStatus.Active)
        {
            return Result<LoginResponse>.Fail("Usuario inactivo. Contacte al administrador.");
        }

        // 5. Generate tokens
        var accessToken = _tokenService.GenerateAccessToken(user, tenant);
        var refreshToken = _tokenService.GenerateRefreshToken();

        // 6. Save refresh token
        var refreshTokenEntity = new Domain.Entities.RefreshToken
        {
            UserId = user.Id,
            Token = HashToken(refreshToken),
            ExpiresAt = _dateTimeService.UtcNow.AddDays(7),
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.RefreshTokens.Add(refreshTokenEntity);

        // 7. Update last login
        user.LastLoginAt = _dateTimeService.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        // 8. Build response
        var response = new LoginResponse(
            AccessToken: accessToken,
            RefreshToken: refreshToken,
            ExpiresIn: 1800, // 30 minutes
            User: new UserDto(
                Id: user.Id,
                Email: user.Email,
                FirstName: user.FirstName,
                LastName: user.LastName,
                Role: user.Role.ToString(),
                Tenant: new TenantDto(
                    Id: tenant.Id,
                    Name: tenant.Name,
                    Slug: tenant.Slug
                )
            )
        );

        return Result<LoginResponse>.Ok(response);
    }

    private static bool VerifyPassword(string password, string? passwordHash)
    {
        if (string.IsNullOrEmpty(passwordHash))
            return false;

        return BCrypt.Net.BCrypt.Verify(password, passwordHash);
    }

    private static string HashToken(string token)
    {
        using var sha256 = System.Security.Cryptography.SHA256.Create();
        var bytes = System.Text.Encoding.UTF8.GetBytes(token);
        var hash = sha256.ComputeHash(bytes);
        return Convert.ToBase64String(hash);
    }
}
