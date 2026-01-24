using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Invoices.DTOs;

namespace SaasFactory.Application.Features.Invoices.Queries.GetInvoiceById;

public class GetInvoiceByIdQueryHandler : IRequestHandler<GetInvoiceByIdQuery, Result<InvoiceDetailDto>>
{
    private readonly IApplicationDbContext _context;

    public GetInvoiceByIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result<InvoiceDetailDto>> Handle(GetInvoiceByIdQuery request, CancellationToken cancellationToken)
    {
        var invoice = await _context.Invoices
            .Include(i => i.Tenant)
            .AsNoTracking()
            .Where(i => i.Id == request.Id)
            .Select(i => new InvoiceDetailDto(
                i.Id,
                i.TenantId,
                i.Tenant.Name,
                i.Tenant.Slug,
                i.InvoiceNumber,
                i.PeriodStart,
                i.PeriodEnd,
                i.Amount,
                i.Status,
                i.DueDate,
                i.PaidAt,
                i.PaymentMethod,
                i.PaymentReference,
                i.Notes,
                i.ReminderSentAt,
                i.PaymentConfirmationSentAt,
                i.CreatedAt,
                i.UpdatedAt
            ))
            .FirstOrDefaultAsync(cancellationToken);

        if (invoice == null)
        {
            return Result<InvoiceDetailDto>.Fail("Factura no encontrada");
        }

        return Result<InvoiceDetailDto>.Ok(invoice);
    }
}
