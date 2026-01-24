using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Invoices.DTOs;

namespace SaasFactory.Application.Features.Invoices.Queries.GetInvoices;

public class GetInvoicesQueryHandler : IRequestHandler<GetInvoicesQuery, Result<PaginatedList<InvoiceListItemDto>>>
{
    private readonly IApplicationDbContext _context;

    public GetInvoicesQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result<PaginatedList<InvoiceListItemDto>>> Handle(GetInvoicesQuery request, CancellationToken cancellationToken)
    {
        var query = _context.Invoices
            .Include(i => i.Tenant)
            .AsNoTracking();

        // Filter by tenant
        if (request.TenantId.HasValue)
        {
            query = query.Where(i => i.TenantId == request.TenantId.Value);
        }

        // Filter by search (tenant name or invoice number)
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(i =>
                i.Tenant.Name.ToLower().Contains(search) ||
                i.Tenant.Slug.ToLower().Contains(search) ||
                i.InvoiceNumber.ToLower().Contains(search));
        }

        // Filter by status
        if (request.Status.HasValue)
        {
            query = query.Where(i => i.Status == request.Status.Value);
        }

        // Filter by date range (using PeriodStart for filtering)
        if (request.DateFrom.HasValue)
        {
            query = query.Where(i => i.PeriodStart >= request.DateFrom.Value);
        }

        if (request.DateTo.HasValue)
        {
            query = query.Where(i => i.PeriodStart <= request.DateTo.Value);
        }

        // Sort
        query = request.SortBy.ToLower() switch
        {
            "invoicenumber" => request.SortOrder.ToLower() == "asc"
                ? query.OrderBy(i => i.InvoiceNumber)
                : query.OrderByDescending(i => i.InvoiceNumber),
            "tenant" => request.SortOrder.ToLower() == "asc"
                ? query.OrderBy(i => i.Tenant.Name)
                : query.OrderByDescending(i => i.Tenant.Name),
            "duedate" => request.SortOrder.ToLower() == "asc"
                ? query.OrderBy(i => i.DueDate)
                : query.OrderByDescending(i => i.DueDate),
            "status" => request.SortOrder.ToLower() == "asc"
                ? query.OrderBy(i => i.Status)
                : query.OrderByDescending(i => i.Status),
            "amount" => request.SortOrder.ToLower() == "asc"
                ? query.OrderBy(i => i.Amount)
                : query.OrderByDescending(i => i.Amount),
            _ => request.SortOrder.ToLower() == "asc"
                ? query.OrderBy(i => i.CreatedAt)
                : query.OrderByDescending(i => i.CreatedAt)
        };

        // Project to DTO
        var projectedQuery = query.Select(i => new InvoiceListItemDto(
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
            i.CreatedAt
        ));

        var paginatedList = await PaginatedList<InvoiceListItemDto>.CreateAsync(
            projectedQuery,
            request.Page,
            request.PageSize,
            cancellationToken);

        return Result<PaginatedList<InvoiceListItemDto>>.Ok(paginatedList);
    }
}
