using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Plans.DTOs;

namespace SaasFactory.Application.Features.Plans.Queries.GetPlans;

public record GetPlansQuery(bool? ActiveOnly = null) : IRequest<Result<List<PlanSummaryDto>>>;
