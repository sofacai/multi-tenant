using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Invoices.Commands.SendInvoiceReminder;

public class SendInvoiceReminderCommandHandler : IRequestHandler<SendInvoiceReminderCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;
    private readonly IDateTimeService _dateTimeService;
    private readonly IEmailService _emailService;

    public SendInvoiceReminderCommandHandler(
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

    public async Task<Result> Handle(SendInvoiceReminderCommand request, CancellationToken cancellationToken)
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

        var adminEmail = invoice.Tenant.Users.FirstOrDefault()?.Email ?? invoice.Tenant.Email;
        if (string.IsNullOrEmpty(adminEmail))
        {
            return Result.Fail("No se encontró email de contacto para el tenant");
        }

        var daysUntilDue = (invoice.DueDate - _dateTimeService.UtcNow).Days;
        var dueStatus = daysUntilDue < 0
            ? $"VENCIDA hace {Math.Abs(daysUntilDue)} días"
            : daysUntilDue == 0
                ? "VENCE HOY"
                : $"vence en {daysUntilDue} días";

        var tenantName = invoice.Tenant.Name;
        var tenantUrl = $"https://app.saasfactory.com/{invoice.Tenant.Slug}";

        var message = request.CustomMessage ??
            $"Estimado cliente de {tenantName},\n\n" +
            $"Le recordamos que tiene pendiente el pago de la factura {invoice.InvoiceNumber}.\n\n" +
            $"📋 DETALLE DE LA FACTURA\n" +
            $"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
            $"Negocio: {tenantName}\n" +
            $"Factura N°: {invoice.InvoiceNumber}\n" +
            $"Monto: ${invoice.Amount:N2}\n" +
            $"Período: {invoice.PeriodStart:dd/MM/yyyy} - {invoice.PeriodEnd:dd/MM/yyyy}\n" +
            $"Fecha de vencimiento: {invoice.DueDate:dd/MM/yyyy} ({dueStatus})\n\n" +
            $"🔗 Acceda a su cuenta: {tenantUrl}\n\n" +
            "Por favor, realice el pago a la brevedad para evitar la suspensión del servicio.\n\n" +
            "Saludos,\nEquipo de SaaS Factory";

        try
        {
            await _emailService.SendEmailAsync(
                adminEmail,
                $"Recordatorio de pago - Factura {invoice.InvoiceNumber}",
                message,
                cancellationToken);

            var now = _dateTimeService.UtcNow;
            invoice.ReminderSentAt = now;
            invoice.UpdatedAt = now;

            // Log to audit
            var auditLog = new TenantAuditLog
            {
                Id = Guid.NewGuid(),
                TenantId = invoice.TenantId,
                EventType = TenantAuditEventTypes.InvoiceReminderSent,
                Description = $"Recordatorio enviado para factura {invoice.InvoiceNumber}",
                NewValue = request.CustomMessage != null ? "Mensaje personalizado" : "Mensaje estándar",
                PerformedById = _currentUserService.UserId,
                PerformedByEmail = _currentUserService.Email,
                CreatedAt = now
            };
            _context.TenantAuditLogs.Add(auditLog);

            await _context.SaveChangesAsync(cancellationToken);

            return Result.Ok();
        }
        catch (Exception ex)
        {
            return Result.Fail($"Error al enviar el email: {ex.Message}");
        }
    }
}
