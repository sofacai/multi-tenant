using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Tenants.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Tenants.Queries.GetTenantById;

public class GetTenantByIdQueryHandler : IRequestHandler<GetTenantByIdQuery, Result<TenantDetailDto>>
{
    private readonly IApplicationDbContext _context;

    public GetTenantByIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Result<TenantDetailDto>> Handle(GetTenantByIdQuery request, CancellationToken cancellationToken)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Plan)
            .Include(t => t.Subscription)
            .Include(t => t.Users)
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken);

        if (tenant == null)
        {
            return Result<TenantDetailDto>.Fail("Tenant no encontrado");
        }

        // Get admin user (first Admin role user)
        var admin = tenant.Users
            .Where(u => u.Role == UserRole.Admin)
            .OrderBy(u => u.CreatedAt)
            .FirstOrDefault();

        // Get pending admin invitation if no admin exists
        PendingAdminDto? pendingAdmin = null;
        if (admin == null)
        {
            var pendingInvitation = await _context.Invitations
                .AsNoTracking()
                .Where(i => i.TenantId == tenant.Id && i.Role == UserRole.Admin && i.AcceptedAt == null)
                .OrderBy(i => i.CreatedAt)
                .FirstOrDefaultAsync(cancellationToken);

            if (pendingInvitation != null)
            {
                pendingAdmin = new PendingAdminDto(
                    pendingInvitation.Id,
                    pendingInvitation.Email,
                    pendingInvitation.FirstName,
                    pendingInvitation.LastName,
                    pendingInvitation.ExpiresAt,
                    pendingInvitation.ExpiresAt <= DateTime.UtcNow,
                    pendingInvitation.CreatedAt
                );
            }
        }

        var dto = new TenantDetailDto(
            Id: tenant.Id,
            Name: tenant.Name,
            Slug: tenant.Slug,
            Status: tenant.Status,
            LogoUrl: tenant.LogoUrl,
            PrimaryColor: tenant.PrimaryColor,
            SecondaryColor: tenant.SecondaryColor,
            Address: tenant.Address,
            Phone: tenant.Phone,
            Email: tenant.Email,
            Plan: new PlanSummaryDto(tenant.Plan.Id, tenant.Plan.Name),
            Subscription: tenant.Subscription != null
                ? new SubscriptionSummaryDto(
                    tenant.Subscription.Id,
                    tenant.Subscription.Status,
                    tenant.Subscription.CurrentPeriodEnd)
                : null,
            Admin: admin != null
                ? new TenantAdminDto(
                    admin.Id,
                    admin.Email,
                    admin.FirstName,
                    admin.LastName,
                    admin.CreatedAt)
                : null,
            PendingAdmin: pendingAdmin,
            UsersCount: tenant.Users.Count,
            CreatedAt: tenant.CreatedAt,
            UpdatedAt: tenant.UpdatedAt
        );

        return Result<TenantDetailDto>.Ok(dto);
    }
}
