using SaasFactory.Domain.Enums;

namespace SaasFactory.Domain.Entities;

public class Invoice
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Tenant Tenant { get; set; } = null!;

    /// <summary>
    /// Invoice number for display (e.g., INV-2024-001)
    /// </summary>
    public string InvoiceNumber { get; set; } = string.Empty;

    /// <summary>
    /// Start of the billing period
    /// </summary>
    public DateTime PeriodStart { get; set; }

    /// <summary>
    /// End of the billing period
    /// </summary>
    public DateTime PeriodEnd { get; set; }

    /// <summary>
    /// Amount to pay (from plan price at time of creation)
    /// </summary>
    public decimal Amount { get; set; }

    /// <summary>
    /// Current status of the invoice
    /// </summary>
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Pending;

    /// <summary>
    /// Due date for payment (typically 10 days from creation)
    /// </summary>
    public DateTime DueDate { get; set; }

    /// <summary>
    /// When the invoice was marked as paid
    /// </summary>
    public DateTime? PaidAt { get; set; }

    /// <summary>
    /// Payment method used (transferencia, efectivo, etc)
    /// </summary>
    public string? PaymentMethod { get; set; }

    /// <summary>
    /// Reference number for payment (transaction id, etc)
    /// </summary>
    public string? PaymentReference { get; set; }

    /// <summary>
    /// Internal notes from superadmin
    /// </summary>
    public string? Notes { get; set; }

    /// <summary>
    /// When reminder email was last sent
    /// </summary>
    public DateTime? ReminderSentAt { get; set; }

    /// <summary>
    /// When payment confirmation was sent
    /// </summary>
    public DateTime? PaymentConfirmationSentAt { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
