using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Invoices.Commands.CreateInvoice;

public class CreateInvoiceCommandHandler : IRequestHandler<CreateInvoiceCommand, Result<Guid>>
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;
    private readonly ICurrentUserService _currentUserService;

    public CreateInvoiceCommandHandler(
        IApplicationDbContext context,
        IDateTimeService dateTimeService,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
        _currentUserService = currentUserService;
    }

    public async Task<Result<Guid>> Handle(CreateInvoiceCommand request, CancellationToken cancellationToken)
    {
        var tenant = await _context.Tenants
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == request.TenantId, cancellationToken);

        if (tenant == null)
        {
            return Result<Guid>.Fail("Tenant no encontrado");
        }

        // Check if there's already an invoice for this period
        var existingInvoice = await _context.Invoices
            .AsNoTracking()
            .AnyAsync(i => i.TenantId == request.TenantId
                && i.PeriodStart == request.PeriodStart
                && i.PeriodEnd == request.PeriodEnd
                && i.Status != InvoiceStatus.Cancelled,
                cancellationToken);

        if (existingInvoice)
        {
            return Result<Guid>.Fail("Ya existe una factura para este período");
        }

        // Generate invoice number: INV-YYYY-NNNN
        var year = _dateTimeService.UtcNow.Year;
        var lastInvoice = await _context.Invoices
            .AsNoTracking()
            .Where(i => i.InvoiceNumber.StartsWith($"INV-{year}-"))
            .OrderByDescending(i => i.InvoiceNumber)
            .FirstOrDefaultAsync(cancellationToken);

        int nextNumber = 1;
        if (lastInvoice != null)
        {
            var parts = lastInvoice.InvoiceNumber.Split('-');
            if (parts.Length == 3 && int.TryParse(parts[2], out var lastNumber))
            {
                nextNumber = lastNumber + 1;
            }
        }

        var invoiceNumber = $"INV-{year}-{nextNumber:D4}";
        var now = _dateTimeService.UtcNow;

        var invoice = new Invoice
        {
            Id = Guid.NewGuid(),
            TenantId = request.TenantId,
            InvoiceNumber = invoiceNumber,
            PeriodStart = request.PeriodStart,
            PeriodEnd = request.PeriodEnd,
            Amount = request.Amount,
            Status = InvoiceStatus.Pending,
            DueDate = now.AddDays(request.DueDays),
            CreatedAt = now
        };

        _context.Invoices.Add(invoice);

        // Log to audit
        var auditLog = new TenantAuditLog
        {
            Id = Guid.NewGuid(),
            TenantId = request.TenantId,
            EventType = TenantAuditEventTypes.InvoiceCreated,
            Description = $"Factura {invoiceNumber} creada por ${request.Amount:N2}",
            NewValue = invoiceNumber,
            PerformedById = _currentUserService.UserId,
            PerformedByEmail = _currentUserService.Email ?? "Sistema",
            CreatedAt = now
        };
        _context.TenantAuditLogs.Add(auditLog);

        await _context.SaveChangesAsync(cancellationToken);

        return Result<Guid>.Ok(invoice.Id);
    }
}
