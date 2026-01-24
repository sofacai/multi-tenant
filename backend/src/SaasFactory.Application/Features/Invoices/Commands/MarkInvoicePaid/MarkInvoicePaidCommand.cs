using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Invoices.Commands.MarkInvoicePaid;

public record MarkInvoicePaidCommand(
    Guid InvoiceId,
    string PaymentMethod,
    string? PaymentReference,
    string? Notes,
    bool SendConfirmation = true,
    string? ConfirmationMessage = null
) : IRequest<Result>;
