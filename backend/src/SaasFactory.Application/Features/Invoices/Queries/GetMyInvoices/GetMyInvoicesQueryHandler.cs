using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Invoices.DTOs;

namespace SaasFactory.Application.Features.Invoices.Queries.GetMyInvoices;

public class GetMyInvoicesQueryHandler : IRequestHandler<GetMyInvoicesQuery, Result<PaginatedList<TenantInvoiceDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;

    public GetMyInvoicesQueryHandler(IApplicationDbContext context, ICurrentTenantService currentTenantService)
    {
        _context = context;
        _currentTenantService = currentTenantService;
    }

    public async Task<Result<PaginatedList<TenantInvoiceDto>>> Handle(GetMyInvoicesQuery request, CancellationToken cancellationToken)
    {
        if (!_currentTenantService.TenantId.HasValue)
        {
            return Result<PaginatedList<TenantInvoiceDto>>.Fail("Tenant no identificado");
        }

        var query = _context.Invoices
            .AsNoTracking()
            .Where(i => i.TenantId == _currentTenantService.TenantId.Value)
            .OrderByDescending(i => i.CreatedAt)
            .Select(i => new TenantInvoiceDto(
                i.Id,
                i.InvoiceNumber,
                i.PeriodStart,
                i.PeriodEnd,
                i.Amount,
                i.Status,
                i.DueDate,
                i.PaidAt,
                i.PaymentMethod,
                i.CreatedAt
            ));

        var paginatedList = await PaginatedList<TenantInvoiceDto>.CreateAsync(
            query,
            request.Page,
            request.PageSize,
            cancellationToken);

        return Result<PaginatedList<TenantInvoiceDto>>.Ok(paginatedList);
    }
}
