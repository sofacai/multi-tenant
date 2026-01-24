namespace SaasFactory.Domain.Entities;

/// <summary>
/// Registro de auditoría para cambios administrativos en un tenant
/// </summary>
public class TenantAuditLog
{
    public Guid Id { get; set; }

    public Guid TenantId { get; set; }
    public Tenant Tenant { get; set; } = null!;

    /// <summary>
    /// Tipo de evento: StatusChange, PlanChange, DataUpdate, Created, etc.
    /// </summary>
    public string EventType { get; set; } = null!;

    /// <summary>
    /// Descripción legible del cambio
    /// </summary>
    public string Description { get; set; } = null!;

    /// <summary>
    /// Valor anterior (JSON o string simple)
    /// </summary>
    public string? OldValue { get; set; }

    /// <summary>
    /// Valor nuevo (JSON o string simple)
    /// </summary>
    public string? NewValue { get; set; }

    /// <summary>
    /// Razón del cambio (opcional, ej: "No pagó 3 meses")
    /// </summary>
    public string? Reason { get; set; }

    /// <summary>
    /// Usuario que realizó el cambio (SuperAdmin)
    /// </summary>
    public Guid? PerformedById { get; set; }
    public User? PerformedBy { get; set; }

    /// <summary>
    /// Email del usuario que realizó el cambio (para mantener historial si se borra el user)
    /// </summary>
    public string? PerformedByEmail { get; set; }

    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// Tipos de eventos de auditoría
/// </summary>
public static class TenantAuditEventTypes
{
    public const string Created = "Created";
    public const string StatusChange = "StatusChange";
    public const string PlanChange = "PlanChange";
    public const string DataUpdate = "DataUpdate";
    public const string SubscriptionChange = "SubscriptionChange";
    public const string InvoiceCreated = "InvoiceCreated";
    public const string InvoicePaid = "InvoicePaid";
    public const string InvoiceOverdue = "InvoiceOverdue";
    public const string InvoiceReminderSent = "InvoiceReminderSent";
    public const string InvoicePaymentConfirmationSent = "InvoicePaymentConfirmationSent";
    public const string AutoSuspended = "AutoSuspended";
}
