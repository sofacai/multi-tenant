using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Invoices.DTOs;

namespace SaasFactory.Application.Features.Invoices.Queries.GetMyInvoices;

public record GetMyInvoicesQuery(
    int Page = 1,
    int PageSize = 10
) : IRequest<Result<PaginatedList<TenantInvoiceDto>>>;
