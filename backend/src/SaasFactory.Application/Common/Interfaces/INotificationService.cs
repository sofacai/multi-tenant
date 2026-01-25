namespace SaasFactory.Application.Common.Interfaces;

public interface INotificationService
{
    /// <summary>
    /// Create a notification for a specific user
    /// </summary>
    Task CreateAsync(Guid userId, Guid? tenantId, string type, string title, string message, string? data = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// Create notifications for all SuperAdmins
    /// </summary>
    Task NotifySuperAdminsAsync(string type, string title, string message, string? data = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// Create notifications for all admins of a tenant
    /// </summary>
    Task NotifyTenantAdminsAsync(Guid tenantId, string type, string title, string message, string? data = null, CancellationToken cancellationToken = default);
}

public static class NotificationTypes
{
    public const string Info = "info";
    public const string Success = "success";
    public const string Warning = "warning";
    public const string Error = "error";

    // Business events
    public const string NewTenant = "new_tenant";
    public const string TenantRegistered = "tenant_registered";
    public const string UserLimitReached = "user_limit_reached";
    public const string UserLimitWarning = "user_limit_warning";
    public const string ClientLimitReached = "client_limit_reached";
    public const string ClientLimitWarning = "client_limit_warning";
    public const string InvoicePending = "invoice_pending";
    public const string InvoiceOverdue = "invoice_overdue";
}
