using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Invoices.Commands.CreateInvoice;

public record CreateInvoiceCommand(
    Guid TenantId,
    DateTime PeriodStart,
    DateTime PeriodEnd,
    decimal Amount,
    int DueDays = 10
) : IRequest<Result<Guid>>;
