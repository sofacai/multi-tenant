using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Invoices.DTOs;

public record InvoiceListItemDto(
    Guid Id,
    Guid TenantId,
    string TenantName,
    string TenantSlug,
    string InvoiceNumber,
    DateTime PeriodStart,
    DateTime PeriodEnd,
    decimal Amount,
    InvoiceStatus Status,
    DateTime DueDate,
    DateTime? PaidAt,
    DateTime CreatedAt
);

public record InvoiceDetailDto(
    Guid Id,
    Guid TenantId,
    string TenantName,
    string TenantSlug,
    string InvoiceNumber,
    DateTime PeriodStart,
    DateTime PeriodEnd,
    decimal Amount,
    InvoiceStatus Status,
    DateTime DueDate,
    DateTime? PaidAt,
    string? PaymentMethod,
    string? PaymentReference,
    string? Notes,
    DateTime? ReminderSentAt,
    DateTime? PaymentConfirmationSentAt,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public record TenantInvoiceDto(
    Guid Id,
    string InvoiceNumber,
    DateTime PeriodStart,
    DateTime PeriodEnd,
    decimal Amount,
    InvoiceStatus Status,
    DateTime DueDate,
    DateTime? PaidAt,
    string? PaymentMethod,
    DateTime CreatedAt
);

public record MarkInvoicePaidRequest(
    string PaymentMethod,
    string? PaymentReference,
    string? Notes,
    bool SendConfirmation = true,
    string? ConfirmationMessage = null
);

public record SendReminderRequest(
    string? CustomMessage = null
);
