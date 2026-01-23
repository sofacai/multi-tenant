using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Auth.Commands.ResetPassword;

public class ResetPasswordCommandHandler : IRequestHandler<ResetPasswordCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;

    public ResetPasswordCommandHandler(
        IApplicationDbContext context,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
    }

    public async Task<Result> Handle(ResetPasswordCommand request, CancellationToken cancellationToken)
    {
        // 1. Find tenant
        var tenant = await _context.Tenants
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Slug == request.Slug, cancellationToken);

        if (tenant == null || tenant.Status != TenantStatus.Active)
        {
            return Result.Fail("Token inválido o expirado");
        }

        // 2. Find password reset token (starts with PWD_)
        if (!request.Token.StartsWith("PWD_"))
        {
            return Result.Fail("Token inválido o expirado");
        }

        var invitation = await _context.Invitations
            .FirstOrDefaultAsync(i =>
                i.TenantId == tenant.Id &&
                i.Token == request.Token &&
                i.AcceptedAt == null,
                cancellationToken);

        if (invitation == null)
        {
            return Result.Fail("Token inválido o expirado");
        }

        if (invitation.ExpiresAt < _dateTimeService.UtcNow)
        {
            return Result.Fail("El token ha expirado. Solicita un nuevo enlace de recuperación.");
        }

        // 3. Find user
        var user = await _context.Users
            .FirstOrDefaultAsync(u =>
                u.TenantId == tenant.Id &&
                u.Email == invitation.Email,
                cancellationToken);

        if (user == null || user.Status != UserStatus.Active)
        {
            return Result.Fail("Usuario no encontrado o inactivo");
        }

        // 4. Update password
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);
        user.UpdatedAt = _dateTimeService.UtcNow;

        // 5. Mark token as used
        invitation.AcceptedAt = _dateTimeService.UtcNow;

        // 6. Revoke all existing refresh tokens for security
        var refreshTokens = await _context.RefreshTokens
            .Where(rt => rt.UserId == user.Id && rt.RevokedAt == null)
            .ToListAsync(cancellationToken);

        foreach (var token in refreshTokens)
        {
            token.RevokedAt = _dateTimeService.UtcNow;
        }

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok("Contraseña actualizada exitosamente");
    }
}
