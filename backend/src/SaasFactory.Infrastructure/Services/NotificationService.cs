using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Infrastructure.Services;

public class NotificationService : INotificationService
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;

    public NotificationService(IApplicationDbContext context, IDateTimeService dateTimeService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
    }

    public async Task CreateAsync(Guid userId, Guid? tenantId, string type, string title, string message, string? data = null, CancellationToken cancellationToken = default)
    {
        var notification = new Notification
        {
            UserId = userId,
            TenantId = tenantId,
            Type = type,
            Title = title,
            Message = message,
            Data = data,
            IsRead = false,
            CreatedAt = _dateTimeService.UtcNow,
            UpdatedAt = _dateTimeService.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task NotifySuperAdminsAsync(string type, string title, string message, string? data = null, CancellationToken cancellationToken = default)
    {
        var superAdminIds = await _context.Users
            .Where(u => u.Role == UserRole.SuperAdmin && u.DeletedAt == null)
            .Select(u => u.Id)
            .ToListAsync(cancellationToken);

        var now = _dateTimeService.UtcNow;

        foreach (var adminId in superAdminIds)
        {
            var notification = new Notification
            {
                UserId = adminId,
                TenantId = null,
                Type = type,
                Title = title,
                Message = message,
                Data = data,
                IsRead = false,
                CreatedAt = now,
                UpdatedAt = now
            };

            _context.Notifications.Add(notification);
        }

        if (superAdminIds.Any())
        {
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task NotifyTenantAdminsAsync(Guid tenantId, string type, string title, string message, string? data = null, CancellationToken cancellationToken = default)
    {
        var adminIds = await _context.Users
            .Where(u => u.TenantId == tenantId && u.Role == UserRole.Admin && u.DeletedAt == null)
            .Select(u => u.Id)
            .ToListAsync(cancellationToken);

        var now = _dateTimeService.UtcNow;

        foreach (var adminId in adminIds)
        {
            var notification = new Notification
            {
                UserId = adminId,
                TenantId = tenantId,
                Type = type,
                Title = title,
                Message = message,
                Data = data,
                IsRead = false,
                CreatedAt = now,
                UpdatedAt = now
            };

            _context.Notifications.Add(notification);
        }

        if (adminIds.Any())
        {
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
