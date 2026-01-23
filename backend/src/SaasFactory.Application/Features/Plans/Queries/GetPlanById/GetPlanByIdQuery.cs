using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Plans.DTOs;

namespace SaasFactory.Application.Features.Plans.Queries.GetPlanById;

public record GetPlanByIdQuery(Guid Id) : IRequest<Result<PlanDto>>;
