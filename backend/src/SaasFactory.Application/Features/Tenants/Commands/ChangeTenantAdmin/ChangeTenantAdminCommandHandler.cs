using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Tenants.Commands.ChangeTenantAdmin;

public class ChangeTenantAdminCommandHandler : IRequestHandler<ChangeTenantAdminCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;
    private readonly ICurrentUserService _currentUserService;

    public ChangeTenantAdminCommandHandler(
        IApplicationDbContext context,
        IDateTimeService dateTimeService,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
        _currentUserService = currentUserService;
    }

    public async Task<Result> Handle(ChangeTenantAdminCommand request, CancellationToken cancellationToken)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Users)
            .FirstOrDefaultAsync(t => t.Id == request.TenantId, cancellationToken);

        if (tenant == null)
        {
            return Result.Fail("Tenant no encontrado");
        }

        // Get current admin
        var currentAdmin = tenant.Users
            .Where(u => u.Role == UserRole.Admin)
            .OrderBy(u => u.CreatedAt)
            .FirstOrDefault();

        var oldAdminEmail = currentAdmin?.Email ?? "Sin admin";

        // Check if new email already exists in this tenant
        var existingUser = tenant.Users.FirstOrDefault(u => u.Email.ToLower() == request.Email.ToLower());

        if (existingUser != null && existingUser.Id != currentAdmin?.Id)
        {
            // Promote existing user to admin
            if (currentAdmin != null)
            {
                currentAdmin.Role = UserRole.User;
                currentAdmin.UpdatedAt = _dateTimeService.UtcNow;
            }

            existingUser.Role = UserRole.Admin;
            existingUser.FirstName = request.FirstName;
            existingUser.LastName = request.LastName;
            existingUser.UpdatedAt = _dateTimeService.UtcNow;
        }
        else if (currentAdmin != null)
        {
            // Update current admin info
            currentAdmin.Email = request.Email.ToLower();
            currentAdmin.FirstName = request.FirstName;
            currentAdmin.LastName = request.LastName;
            currentAdmin.UpdatedAt = _dateTimeService.UtcNow;
        }
        else
        {
            // No admin exists, create new one with temporary password
            var tempPassword = BCrypt.Net.BCrypt.HashPassword("TempAdmin123!");
            var newAdmin = new User
            {
                Id = Guid.NewGuid(),
                TenantId = tenant.Id,
                Email = request.Email.ToLower(),
                PasswordHash = tempPassword,
                FirstName = request.FirstName,
                LastName = request.LastName,
                Role = UserRole.Admin,
                Status = UserStatus.Active,
                EmailVerified = false,
                CreatedAt = _dateTimeService.UtcNow,
                UpdatedAt = _dateTimeService.UtcNow
            };
            _context.Users.Add(newAdmin);
        }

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
            Description = $"Admin cambiado de '{oldAdminEmail}' a '{request.Email}'",
            OldValue = oldAdminEmail,
            NewValue = $"{request.FirstName} {request.LastName} <{request.Email}>",
            Reason = null,
            PerformedById = _currentUserService.UserId,
            PerformedByEmail = performedByEmail,
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.TenantAuditLogs.Add(auditLog);
        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok("Admin actualizado exitosamente");
    }
}
