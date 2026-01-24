using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Invoices.Commands.CreateInvoice;
using SaasFactory.Application.Features.Invoices.Commands.MarkInvoicePaid;
using SaasFactory.Application.Features.Invoices.Commands.SendInvoiceReminder;
using SaasFactory.Application.Features.Invoices.DTOs;
using SaasFactory.Application.Features.Invoices.Queries.GetInvoiceById;
using SaasFactory.Application.Features.Invoices.Queries.GetInvoices;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/admin/invoices")]
[Authorize(Roles = "SuperAdmin")]
public class AdminInvoicesController : BaseApiController
{
    /// <summary>
    /// Get all invoices (paginated)
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetInvoices(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        [FromQuery] InvoiceStatus? status = null,
        [FromQuery] Guid? tenantId = null,
        [FromQuery] DateTime? dateFrom = null,
        [FromQuery] DateTime? dateTo = null,
        [FromQuery] string sortBy = "createdAt",
        [FromQuery] string sortOrder = "desc")
    {
        var query = new GetInvoicesQuery(page, pageSize, search, status, tenantId, dateFrom, dateTo, sortBy, sortOrder);
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    /// <summary>
    /// Get invoice by ID
    /// </summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetInvoice(Guid id)
    {
        var query = new GetInvoiceByIdQuery(id);
        var result = await Mediator.Send(query);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Get invoices for a specific tenant
    /// </summary>
    [HttpGet("tenant/{tenantId:guid}")]
    public async Task<IActionResult> GetTenantInvoices(
        Guid tenantId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] InvoiceStatus? status = null)
    {
        var query = new GetInvoicesQuery(page, pageSize, null, status, tenantId, null, null, "createdAt", "desc");
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    /// <summary>
    /// Create a new invoice for a tenant
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateInvoice([FromBody] CreateInvoiceRequest request)
    {
        var command = new CreateInvoiceCommand(
            request.TenantId,
            request.PeriodStart,
            request.PeriodEnd,
            request.Amount,
            request.DueDays
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Created($"/api/v1/admin/invoices/{result.Data}", result);
    }

    /// <summary>
    /// Mark invoice as paid
    /// </summary>
    [HttpPost("{id:guid}/mark-paid")]
    public async Task<IActionResult> MarkInvoicePaid(Guid id, [FromBody] MarkInvoicePaidRequest request)
    {
        var command = new MarkInvoicePaidCommand(
            id,
            request.PaymentMethod,
            request.PaymentReference,
            request.Notes,
            request.SendConfirmation,
            request.ConfirmationMessage
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Send payment reminder
    /// </summary>
    [HttpPost("{id:guid}/send-reminder")]
    public async Task<IActionResult> SendReminder(Guid id, [FromBody] SendReminderRequest request)
    {
        var command = new SendInvoiceReminderCommand(id, request.CustomMessage);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Generate historical invoices for all tenants (utility)
    /// </summary>
    [HttpPost("generate-historical")]
    public async Task<IActionResult> GenerateHistoricalInvoices(
        [FromServices] IApplicationDbContext context,
        [FromServices] IDateTimeService dateTimeService,
        [FromQuery] int monthsBack = 6)
    {
        var tenants = await context.Tenants
            .Include(t => t.Plan)
            .Where(t => t.DeletedAt == null)
            .ToListAsync();

        var now = dateTimeService.UtcNow;
        var invoicesCreated = 0;
        var random = new Random();
        var paymentMethods = new[] { "Transferencia", "Efectivo", "MercadoPago", "Tarjeta" };

        // Track invoice numbers per year to avoid duplicates
        var yearCounters = new Dictionary<int, int>();

        // Initialize counters from existing invoices
        var years = Enumerable.Range(now.Year - 1, 3).ToList(); // Last year, this year, next year
        foreach (var yr in years)
        {
            var lastInvoice = await context.Invoices
                .Where(inv => inv.InvoiceNumber.StartsWith($"INV-{yr}-"))
                .OrderByDescending(inv => inv.InvoiceNumber)
                .FirstOrDefaultAsync();

            if (lastInvoice != null)
            {
                var parts = lastInvoice.InvoiceNumber.Split('-');
                if (parts.Length == 3 && int.TryParse(parts[2], out var lastNumber))
                {
                    yearCounters[yr] = lastNumber;
                }
            }
            else
            {
                yearCounters[yr] = 0;
            }
        }

        foreach (var tenant in tenants)
        {
            // Generate invoices for each month
            for (int i = monthsBack; i >= 0; i--)
            {
                var periodStart = now.AddMonths(-i).Date;
                periodStart = new DateTime(periodStart.Year, periodStart.Month, tenant.CreatedAt.Day > 28 ? 28 : tenant.CreatedAt.Day);
                var periodEnd = periodStart.AddMonths(1).AddDays(-1);

                // Check if invoice already exists
                var exists = await context.Invoices.AnyAsync(inv =>
                    inv.TenantId == tenant.Id &&
                    inv.PeriodStart.Month == periodStart.Month &&
                    inv.PeriodStart.Year == periodStart.Year);

                if (exists) continue;

                // Get next invoice number from our counter
                var year = periodStart.Year;
                if (!yearCounters.ContainsKey(year))
                {
                    yearCounters[year] = 0;
                }
                yearCounters[year]++;
                var nextNumber = yearCounters[year];

                var invoiceNumber = $"INV-{year}-{nextNumber:D4}";
                var dueDate = periodStart.AddDays(10);

                // Determine status based on date and randomness
                InvoiceStatus status;
                DateTime? paidAt = null;
                string? paymentMethod = null;

                if (i == 0)
                {
                    // Current month - pending
                    status = InvoiceStatus.Pending;
                }
                else if (random.Next(100) < 85)
                {
                    // 85% chance of being paid
                    status = InvoiceStatus.Paid;
                    paidAt = dueDate.AddDays(random.Next(-5, 8));
                    paymentMethod = paymentMethods[random.Next(paymentMethods.Length)];
                }
                else if (random.Next(100) < 50)
                {
                    // Half of unpaid are overdue
                    status = InvoiceStatus.Overdue;
                }
                else
                {
                    status = InvoiceStatus.Pending;
                }

                var invoice = new Invoice
                {
                    Id = Guid.NewGuid(),
                    TenantId = tenant.Id,
                    InvoiceNumber = invoiceNumber,
                    PeriodStart = periodStart,
                    PeriodEnd = periodEnd,
                    Amount = tenant.Plan?.Price ?? 0,
                    Status = status,
                    DueDate = dueDate,
                    PaidAt = paidAt,
                    PaymentMethod = paymentMethod,
                    CreatedAt = periodStart
                };

                context.Invoices.Add(invoice);
                invoicesCreated++;
            }
        }

        await context.SaveChangesAsync();

        return Ok(Result<int>.Ok(invoicesCreated, $"Se crearon {invoicesCreated} facturas históricas"));
    }
}

public record CreateInvoiceRequest(
    Guid TenantId,
    DateTime PeriodStart,
    DateTime PeriodEnd,
    decimal Amount,
    int DueDays = 10
);
