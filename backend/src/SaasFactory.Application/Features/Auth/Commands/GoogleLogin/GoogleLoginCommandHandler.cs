using Google.Apis.Auth;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Auth.DTOs;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Auth.Commands.GoogleLogin;

public class GoogleLoginCommandHandler : IRequestHandler<GoogleLoginCommand, Result<LoginResponse>>
{
    private readonly IApplicationDbContext _context;
    private readonly ITokenService _tokenService;
    private readonly IDateTimeService _dateTimeService;
    private readonly IConfiguration _configuration;
    private readonly ILogger<GoogleLoginCommandHandler> _logger;

    public GoogleLoginCommandHandler(
        IApplicationDbContext context,
        ITokenService tokenService,
        IDateTimeService dateTimeService,
        IConfiguration configuration,
        ILogger<GoogleLoginCommandHandler> logger)
    {
        _context = context;
        _tokenService = tokenService;
        _dateTimeService = dateTimeService;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<Result<LoginResponse>> Handle(GoogleLoginCommand request, CancellationToken cancellationToken)
    {
        // 1. Validate Google token
        GoogleJsonWebSignature.Payload payload;
        try
        {
            var clientId = _configuration["GoogleAuth:ClientId"];
            if (string.IsNullOrEmpty(clientId))
            {
                _logger.LogError("Google ClientId not configured");
                return Result<LoginResponse>.Fail("Error de configuración del servidor");
            }

            var settings = new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = new[] { clientId }
            };

            payload = await GoogleJsonWebSignature.ValidateAsync(request.IdToken, settings);
        }
        catch (InvalidJwtException ex)
        {
            _logger.LogWarning("Invalid Google token: {Message}", ex.Message);
            return Result<LoginResponse>.Fail("Token de Google inválido");
        }

        // 2. Find tenant
        var tenant = await _context.Tenants
            .Include(t => t.Plan)
            .FirstOrDefaultAsync(t => t.Slug == request.Slug && t.Status == TenantStatus.Active, cancellationToken);

        if (tenant == null)
        {
            return Result<LoginResponse>.Fail("Tenant no encontrado o inactivo");
        }

        // 3. Check if user exists (case-insensitive email comparison)
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email.ToLower() == payload.Email.ToLower() && u.TenantId == tenant.Id, cancellationToken);

        if (user != null)
        {
            // Existing user - login
            if (user.Status != UserStatus.Active)
            {
                return Result<LoginResponse>.Fail("Usuario inactivo. Contacta al administrador.");
            }

            // Update OAuth info if not set
            if (string.IsNullOrEmpty(user.OAuthProvider))
            {
                user.OAuthProvider = "Google";
                user.OAuthId = payload.Subject;
            }

            user.LastLoginAt = _dateTimeService.UtcNow;
            await _context.SaveChangesAsync(cancellationToken);

            return await GenerateLoginResponse(user, tenant);
        }

        // 4. New user - check for invitation
        Invitation? invitation = null;

        if (!string.IsNullOrEmpty(request.InvitationToken))
        {
            invitation = await _context.Invitations
                .FirstOrDefaultAsync(i =>
                    i.Token == request.InvitationToken &&
                    i.TenantId == tenant.Id &&
                    i.AcceptedAt == null,
                    cancellationToken);

            if (invitation == null)
            {
                return Result<LoginResponse>.Fail("Invitación no válida o ya utilizada");
            }

            if (invitation.ExpiresAt < _dateTimeService.UtcNow)
            {
                return Result<LoginResponse>.Fail("La invitación ha expirado");
            }

            if (!invitation.Email.Equals(payload.Email, StringComparison.OrdinalIgnoreCase))
            {
                return Result<LoginResponse>.Fail("El email de Google no coincide con el email de la invitación");
            }
        }
        else
        {
            // Try to find pending invitation by email
            invitation = await _context.Invitations
                .FirstOrDefaultAsync(i =>
                    i.Email.ToLower() == payload.Email.ToLower() &&
                    i.TenantId == tenant.Id &&
                    i.AcceptedAt == null &&
                    i.ExpiresAt > _dateTimeService.UtcNow,
                    cancellationToken);

            if (invitation == null)
            {
                return Result<LoginResponse>.Fail("No tienes una invitación pendiente para este tenant. Contacta al administrador.");
            }
        }

        // 5. Create new user from invitation + Google data
        user = new User
        {
            Id = Guid.NewGuid(),
            TenantId = tenant.Id,
            Email = payload.Email,
            FirstName = invitation.FirstName ?? payload.GivenName ?? "",
            LastName = invitation.LastName ?? payload.FamilyName ?? "",
            PasswordHash = null, // No password for OAuth users
            OAuthProvider = "Google",
            OAuthId = payload.Subject,
            Role = invitation.Role,
            Status = UserStatus.Active,
            EmailVerified = true, // Google already verified
            CreatedAt = _dateTimeService.UtcNow,
            LastLoginAt = _dateTimeService.UtcNow
        };

        _context.Users.Add(user);

        // Mark invitation as accepted
        invitation.AcceptedAt = _dateTimeService.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("User {Email} registered via Google OAuth for tenant {TenantSlug}",
            user.Email, tenant.Slug);

        return await GenerateLoginResponse(user, tenant);
    }

    private async Task<Result<LoginResponse>> GenerateLoginResponse(User user, Tenant tenant)
    {
        var accessToken = _tokenService.GenerateAccessToken(user, tenant);
        var refreshToken = _tokenService.GenerateRefreshToken();

        var refreshTokenEntity = new Domain.Entities.RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            Token = refreshToken,
            ExpiresAt = _dateTimeService.UtcNow.AddDays(7),
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.RefreshTokens.Add(refreshTokenEntity);
        await _context.SaveChangesAsync(default);

        var response = new LoginResponse(
            accessToken,
            refreshToken,
            1800, // 30 minutes in seconds
            new UserDto(
                user.Id,
                user.Email,
                user.FirstName,
                user.LastName,
                user.Role.ToString(),
                new TenantDto(tenant.Id, tenant.Name, tenant.Slug)
            )
        );

        return Result<LoginResponse>.Ok(response);
    }
}
