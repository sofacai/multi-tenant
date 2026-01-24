using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Invoices.Commands.MarkInvoicePaid;

public class MarkInvoicePaidCommandHandler : IRequestHandler<MarkInvoicePaidCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;
    private readonly IDateTimeService _dateTimeService;
    private readonly IEmailService _emailService;

    public MarkInvoicePaidCommandHandler(
        IApplicationDbContext context,
        ICurrentUserService currentUserService,
        IDateTimeService dateTimeService,
        IEmailService emailService)
    {
        _context = context;
        _currentUserService = currentUserService;
        _dateTimeService = dateTimeService;
        _emailService = emailService;
    }

    public async Task<Result> Handle(MarkInvoicePaidCommand request, CancellationToken cancellationToken)
    {
        var invoice = await _context.Invoices
            .Include(i => i.Tenant)
            .ThenInclude(t => t.Users.Where(u => u.Role == UserRole.Admin))
            .FirstOrDefaultAsync(i => i.Id == request.InvoiceId, cancellationToken);

        if (invoice == null)
        {
            return Result.Fail("Factura no encontrada");
        }

        if (invoice.Status == InvoiceStatus.Paid)
        {
            return Result.Fail("La factura ya está pagada");
        }

        if (invoice.Status == InvoiceStatus.Cancelled)
        {
            return Result.Fail("La factura está cancelada");
        }

        var now = _dateTimeService.UtcNow;
        var oldStatus = invoice.Status;

        invoice.Status = InvoiceStatus.Paid;
        invoice.PaidAt = now;
        invoice.PaymentMethod = request.PaymentMethod;
        invoice.PaymentReference = request.PaymentReference;
        invoice.Notes = request.Notes;
        invoice.UpdatedAt = now;

        // Log to audit
        var auditLog = new TenantAuditLog
        {
            Id = Guid.NewGuid(),
            TenantId = invoice.TenantId,
            EventType = TenantAuditEventTypes.InvoicePaid,
            Description = $"Factura {invoice.InvoiceNumber} marcada como pagada",
            OldValue = oldStatus.ToString(),
            NewValue = $"Paid - {request.PaymentMethod}",
            Reason = request.PaymentReference,
            PerformedById = _currentUserService.UserId,
            PerformedByEmail = _currentUserService.Email,
            CreatedAt = now
        };
        _context.TenantAuditLogs.Add(auditLog);

        await _context.SaveChangesAsync(cancellationToken);

        // Send payment confirmation if requested
        if (request.SendConfirmation)
        {
            var adminEmail = invoice.Tenant.Users.FirstOrDefault()?.Email ?? invoice.Tenant.Email;
            if (!string.IsNullOrEmpty(adminEmail))
            {
                var tenantName = invoice.Tenant.Name;
                var tenantUrl = $"https://app.saasfactory.com/{invoice.Tenant.Slug}";

                var message = request.ConfirmationMessage ??
                    $"Estimado cliente de {tenantName},\n\n" +
                    $"Confirmamos que hemos recibido el pago de su factura.\n\n" +
                    $"✅ PAGO CONFIRMADO\n" +
                    $"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                    $"Negocio: {tenantName}\n" +
                    $"Factura N°: {invoice.InvoiceNumber}\n" +
                    $"Monto: ${invoice.Amount:N2}\n" +
                    $"Método de pago: {request.PaymentMethod}\n" +
                    $"Período: {invoice.PeriodStart:dd/MM/yyyy} - {invoice.PeriodEnd:dd/MM/yyyy}\n" +
                    $"Fecha de pago: {now:dd/MM/yyyy HH:mm}\n\n" +
                    $"🔗 Acceda a su cuenta: {tenantUrl}\n\n" +
                    "Gracias por su pago. Su servicio continúa activo.\n\n" +
                    "Saludos,\nEquipo de SaaS Factory";

                try
                {
                    await _emailService.SendEmailAsync(
                        adminEmail,
                        $"Confirmación de pago - Factura {invoice.InvoiceNumber}",
                        message,
                        cancellationToken);

                    invoice.PaymentConfirmationSentAt = _dateTimeService.UtcNow;

                    // Log confirmation sent
                    var confirmAudit = new TenantAuditLog
                    {
                        Id = Guid.NewGuid(),
                        TenantId = invoice.TenantId,
                        EventType = TenantAuditEventTypes.InvoicePaymentConfirmationSent,
                        Description = $"Confirmación de pago enviada para factura {invoice.InvoiceNumber}",
                        PerformedById = _currentUserService.UserId,
                        PerformedByEmail = _currentUserService.Email,
                        CreatedAt = _dateTimeService.UtcNow
                    };
                    _context.TenantAuditLogs.Add(confirmAudit);

                    await _context.SaveChangesAsync(cancellationToken);
                }
                catch
                {
                    // Payment marked, but email failed - don't fail the whole operation
                }
            }
        }

        return Result.Ok();
    }
}
