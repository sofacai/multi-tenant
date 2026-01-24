using Microsoft.EntityFrameworkCore;
using SaasFactory.Domain.Entities;

namespace SaasFactory.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<Tenant> Tenants { get; }
    DbSet<User> Users { get; }
    DbSet<Plan> Plans { get; }
    DbSet<Subscription> Subscriptions { get; }
    DbSet<Invitation> Invitations { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    DbSet<Notification> Notifications { get; }
    DbSet<AuditLog> AuditLogs { get; }
    DbSet<TenantAuditLog> TenantAuditLogs { get; }
    DbSet<SystemSetting> SystemSettings { get; }
    DbSet<SmtpSetting> SmtpSettings { get; }
    DbSet<Invoice> Invoices { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
