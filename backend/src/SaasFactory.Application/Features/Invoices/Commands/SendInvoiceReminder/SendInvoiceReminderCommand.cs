using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Invoices.Commands.SendInvoiceReminder;

public record SendInvoiceReminderCommand(
    Guid InvoiceId,
    string? CustomMessage = null
) : IRequest<Result>;
