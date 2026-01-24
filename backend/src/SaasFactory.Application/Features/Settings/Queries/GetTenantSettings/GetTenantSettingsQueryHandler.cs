using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Settings.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Settings.Queries.GetTenantSettings;

public class GetTenantSettingsQueryHandler : IRequestHandler<GetTenantSettingsQuery, Result<TenantSettingsDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;

    public GetTenantSettingsQueryHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService)
    {
        _context = context;
        _currentTenantService = currentTenantService;
    }

    public async Task<Result<TenantSettingsDto>> Handle(GetTenantSettingsQuery request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result<TenantSettingsDto>.Fail("Tenant no identificado");
        }

        var tenant = await _context.Tenants
            .Include(t => t.Plan)
            .Where(t => t.Id == tenantId.Value)
            .FirstOrDefaultAsync(cancellationToken);

        if (tenant == null)
        {
            return Result<TenantSettingsDto>.Fail("Tenant no encontrado");
        }

        // Get active subscription
        var subscription = await _context.Subscriptions
            .Where(s => s.TenantId == tenantId.Value && s.Status == SubscriptionStatus.Active)
            .OrderByDescending(s => s.CreatedAt)
            .FirstOrDefaultAsync(cancellationToken);

        var planInfo = new PlanInfoDto(
            tenant.Plan.Id,
            tenant.Plan.Name,
            tenant.Plan.Price,
            tenant.Plan.MaxUsers,
            tenant.Plan.MaxClients,
            tenant.Plan.Features
        );

        SubscriptionInfoDto? subscriptionInfo = null;
        if (subscription != null)
        {
            subscriptionInfo = new SubscriptionInfoDto(
                subscription.Status.ToString(),
                subscription.CurrentPeriodStart,
                subscription.CurrentPeriodEnd
            );
        }

        var settings = new TenantSettingsDto(
            tenant.Id,
            tenant.Name,
            tenant.Slug,
            tenant.LogoUrl,
            tenant.PrimaryColor,
            tenant.SecondaryColor,
            tenant.Address,
            tenant.Phone,
            tenant.Email,
            tenant.Timezone,
            tenant.Status.ToString(),
            planInfo,
            subscriptionInfo
        );

        return Result<TenantSettingsDto>.Ok(settings);
    }
}
