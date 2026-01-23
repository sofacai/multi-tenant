using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Settings.DTOs;

namespace SaasFactory.Application.Features.Settings.Queries.GetTenantSettings;

public record GetTenantSettingsQuery : IRequest<Result<TenantSettingsDto>>;
