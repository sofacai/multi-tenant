using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Tenants.Commands.ResetAdminPassword;

public class ResetAdminPasswordCommandHandler : IRequestHandler<ResetAdminPasswordCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;
    private readonly ICurrentUserService _currentUserService;

    public ResetAdminPasswordCommandHandler(
        IApplicationDbContext context,
        IDateTimeService dateTimeService,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
        _currentUserService = currentUserService;
    }

    public async Task<Result> Handle(ResetAdminPasswordCommand request, CancellationToken cancellationToken)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Users)
            .FirstOrDefaultAsync(t => t.Id == request.TenantId, cancellationToken);

        if (tenant == null)
        {
            return Result.Fail("Tenant no encontrado");
        }

        // Get current admin
        var admin = tenant.Users
            .Where(u => u.Role == UserRole.Admin)
            .OrderBy(u => u.CreatedAt)
            .FirstOrDefault();

        if (admin == null)
        {
            return Result.Fail("El tenant no tiene un administrador");
        }

        // Validate password
        if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 6)
        {
            return Result.Fail("La contraseña debe tener al menos 6 caracteres");
        }

        // Update password
        admin.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        admin.UpdatedAt = _dateTimeService.UtcNow;

        // Get performer email for audit
        var performedByEmail = _currentUserService.UserId.HasValue
            ? (await _context.Users.AsNoTracking()
                .Where(u => u.Id == _currentUserService.UserId.Value)
                .Select(u => u.Email)
                .FirstOrDefaultAsync(cancellationToken))
            : null;

        // Create audit log
        var auditLog = new TenantAuditLog
        {
            Id = Guid.NewGuid(),
            TenantId = tenant.Id,
            EventType = TenantAuditEventTypes.DataUpdate,
            Description = $"Contraseña del admin '{admin.Email}' reseteada",
            OldValue = null,
            NewValue = null,
            Reason = null,
            PerformedById = _currentUserService.UserId,
            PerformedByEmail = performedByEmail,
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.TenantAuditLogs.Add(auditLog);
        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok("Contraseña reseteada exitosamente");
    }
}
