using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Invoices.DTOs;

namespace SaasFactory.Application.Features.Invoices.Queries.GetInvoiceById;

public record GetInvoiceByIdQuery(Guid Id) : IRequest<Result<InvoiceDetailDto>>;
