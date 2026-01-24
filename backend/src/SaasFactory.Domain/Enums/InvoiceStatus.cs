namespace SaasFactory.Domain.Enums;

public enum InvoiceStatus
{
    /// <summary>
    /// Invoice created, awaiting payment
    /// </summary>
    Pending = 0,

    /// <summary>
    /// Invoice has been paid
    /// </summary>
    Paid = 1,

    /// <summary>
    /// Payment is past due date
    /// </summary>
    Overdue = 2,

    /// <summary>
    /// Invoice was cancelled (e.g., tenant deleted, plan changed)
    /// </summary>
    Cancelled = 3
}
