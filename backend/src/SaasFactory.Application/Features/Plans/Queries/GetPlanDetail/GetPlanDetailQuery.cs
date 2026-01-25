using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Plans.DTOs;

namespace SaasFactory.Application.Features.Plans.Queries.GetPlanDetail;

public record GetPlanDetailQuery(Guid PlanId) : IRequest<Result<PlanDetailDto>>;
