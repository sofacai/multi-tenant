using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Dashboard.DTOs;

namespace SaasFactory.Application.Features.Dashboard.Queries.GetAdminDashboard;

public record GetAdminDashboardQuery : IRequest<Result<AdminDashboardDto>>;
