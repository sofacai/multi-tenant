using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Auth.DTOs;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Auth.Commands.Register;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result<LoginResponse>>
{
    private readonly IApplicationDbContext _context;
    private readonly ITokenService _tokenService;
    private readonly IDateTimeService _dateTimeService;
    private readonly IEmailService _emailService;
    private readonly INotificationService _notificationService;

    public RegisterCommandHandler(
        IApplicationDbContext context,
        ITokenService tokenService,
        IDateTimeService dateTimeService,
        IEmailService emailService,
        INotificationService notificationService)
    {
        _context = context;
        _tokenService = tokenService;
        _dateTimeService = dateTimeService;
        _emailService = emailService;
        _notificationService = notificationService;
    }

    public async Task<Result<LoginResponse>> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        // 1. Find tenant by slug
        var tenant = await _context.Tenants
            .FirstOrDefaultAsync(t => t.Slug == request.Slug, cancellationToken);

        if (tenant == null)
        {
            return Result<LoginResponse>.Fail("Tenant no encontrado");
        }

        // Allow registration for Active or PendingRegistration tenants
        if (tenant.Status != TenantStatus.Active && tenant.Status != TenantStatus.PendingRegistration)
        {
            return Result<LoginResponse>.Fail("El tenant no está disponible para registro");
        }

        // 2. Find and validate invitation
        var invitation = await _context.Invitations
            .FirstOrDefaultAsync(i =>
                i.TenantId == tenant.Id &&
                i.Token == request.Token &&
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

        // 3. Check if user already exists
        var existingUser = await _context.Users
            .AnyAsync(u => u.TenantId == tenant.Id && u.Email == invitation.Email, cancellationToken);

        if (existingUser)
        {
            return Result<LoginResponse>.Fail("Ya existe un usuario con este email");
        }

        // 4. Create user
        var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

        var user = new User
        {
            TenantId = tenant.Id,
            Email = invitation.Email,
            PasswordHash = passwordHash,
            FirstName = request.FirstName,
            LastName = request.LastName,
            Role = invitation.Role,
            Status = UserStatus.Active,
            EmailVerified = true,
            LastLoginAt = _dateTimeService.UtcNow,
            CreatedAt = _dateTimeService.UtcNow,
            UpdatedAt = _dateTimeService.UtcNow
        };

        _context.Users.Add(user);

        // 5. Mark invitation as accepted
        invitation.AcceptedAt = _dateTimeService.UtcNow;

        // 6. If this is an Admin registration and tenant is PendingRegistration, activate the tenant
        if (invitation.Role == UserRole.Admin && tenant.Status == TenantStatus.PendingRegistration)
        {
            var oldStatus = tenant.Status;
            tenant.Status = TenantStatus.Active;
            tenant.AdminConfirmedAt = _dateTimeService.UtcNow;
            tenant.UpdatedAt = _dateTimeService.UtcNow;

            // Log the registration confirmation
            var auditLog = new TenantAuditLog
            {
                Id = Guid.NewGuid(),
                TenantId = tenant.Id,
                EventType = "RegistrationConfirmed",
                Description = $"Admin '{user.Email}' confirmó el registro del tenant",
                OldValue = oldStatus.ToString(),
                NewValue = TenantStatus.Active.ToString(),
                Reason = "Registro de administrador completado",
                PerformedById = user.Id,
                PerformedByEmail = user.Email,
                CreatedAt = _dateTimeService.UtcNow
            };
            _context.TenantAuditLogs.Add(auditLog);

            // Notify SuperAdmins about tenant registration confirmation
            try
            {
                await _notificationService.NotifySuperAdminsAsync(
                    NotificationTypes.TenantRegistered,
                    "Tenant activado",
                    $"El administrador '{user.Email}' ha confirmado el registro del tenant '{tenant.Name}'",
                    System.Text.Json.JsonSerializer.Serialize(new { tenantId = tenant.Id, tenantName = tenant.Name, adminEmail = user.Email }),
                    cancellationToken);
            }
            catch
            {
                // Log but don't fail
            }
        }

        // 7. Generate tokens
        var accessToken = _tokenService.GenerateAccessToken(user, tenant);
        var refreshToken = _tokenService.GenerateRefreshToken();

        var refreshTokenEntity = new Domain.Entities.RefreshToken
        {
            UserId = user.Id,
            Token = HashToken(refreshToken),
            ExpiresAt = _dateTimeService.UtcNow.AddDays(7),
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.RefreshTokens.Add(refreshTokenEntity);

        await _context.SaveChangesAsync(cancellationToken);

        // 7. Send welcome email (fire and forget)
        _ = _emailService.SendWelcomeEmailAsync(user.Email, user.FirstName, tenant.Name, cancellationToken);

        // 8. Build response
        var response = new LoginResponse(
            AccessToken: accessToken,
            RefreshToken: refreshToken,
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

        return Result<LoginResponse>.Ok(response, "Cuenta activada exitosamente");
    }

    private static string HashToken(string token)
    {
        using var sha256 = System.Security.Cryptography.SHA256.Create();
        var bytes = System.Text.Encoding.UTF8.GetBytes(token);
        var hash = sha256.ComputeHash(bytes);
        return Convert.ToBase64String(hash);
    }
}
