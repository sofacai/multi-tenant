using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Invoices.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Invoices.Queries.GetInvoices;

public record GetInvoicesQuery(
    int Page = 1,
    int PageSize = 10,
    string? Search = null,
    InvoiceStatus? Status = null,
    Guid? TenantId = null,
    DateTime? DateFrom = null,
    DateTime? DateTo = null,
    string SortBy = "createdAt",
    string SortOrder = "desc"
) : IRequest<Result<PaginatedList<InvoiceListItemDto>>>;
