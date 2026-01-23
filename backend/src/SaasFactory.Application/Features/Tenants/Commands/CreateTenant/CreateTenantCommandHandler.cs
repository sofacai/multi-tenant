using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Tenants.Commands.CreateTenant;

public class CreateTenantCommandHandler : IRequestHandler<CreateTenantCommand, Result<CreateTenantResponse>>
{
    private readonly IApplicationDbContext _context;
    private readonly IEmailService _emailService;
    private readonly IDateTimeService _dateTimeService;
    private readonly IConfiguration _configuration;
    private readonly ICurrentUserService _currentUserService;

    public CreateTenantCommandHandler(
        IApplicationDbContext context,
        IEmailService emailService,
        IDateTimeService dateTimeService,
        IConfiguration configuration,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _emailService = emailService;
        _dateTimeService = dateTimeService;
        _configuration = configuration;
        _currentUserService = currentUserService;
    }

    public async Task<Result<CreateTenantResponse>> Handle(CreateTenantCommand request, CancellationToken cancellationToken)
    {
        // 1. Validate slug is unique
        var slugExists = await _context.Tenants
            .AnyAsync(t => t.Slug == request.Slug.ToLower(), cancellationToken);

        if (slugExists)
        {
            return Result<CreateTenantResponse>.Fail("Ya existe un tenant con este slug");
        }

        // 2. Validate plan exists
        var plan = await _context.Plans
            .FirstOrDefaultAsync(p => p.Id == request.PlanId && p.IsActive, cancellationToken);

        if (plan == null)
        {
            return Result<CreateTenantResponse>.Fail("Plan no encontrado o inactivo");
        }

        // 3. Create tenant
        var tenant = new Tenant
        {
            PlanId = request.PlanId,
            Name = request.Name,
            Slug = request.Slug.ToLower(),
            Status = TenantStatus.Active,
            Timezone = "UTC",
            CreatedAt = _dateTimeService.UtcNow,
            UpdatedAt = _dateTimeService.UtcNow
        };

        _context.Tenants.Add(tenant);

        // 4. Create subscription
        var subscription = new Subscription
        {
            TenantId = tenant.Id,
            PlanId = request.PlanId,
            Status = SubscriptionStatus.Active,
            CurrentPeriodStart = _dateTimeService.UtcNow,
            CurrentPeriodEnd = _dateTimeService.UtcNow.AddMonths(1),
            CreatedAt = _dateTimeService.UtcNow,
            UpdatedAt = _dateTimeService.UtcNow
        };

        _context.Subscriptions.Add(subscription);

        // 5. Create invitation for admin
        var invitationToken = Guid.NewGuid().ToString("N");

        var invitation = new Invitation
        {
            TenantId = tenant.Id,
            Email = request.AdminEmail.ToLower(),
            FirstName = request.AdminFirstName,
            LastName = request.AdminLastName,
            Role = UserRole.Admin,
            Token = invitationToken,
            ExpiresAt = _dateTimeService.UtcNow.AddDays(7),
            InvitedById = null, // System invitation
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.Invitations.Add(invitation);

        // 6. Create audit log for tenant creation
        var performedByEmail = _currentUserService.UserId.HasValue
            ? (await _context.Users.AsNoTracking()
                .Where(u => u.Id == _currentUserService.UserId.Value)
                .Select(u => u.Email)
                .FirstOrDefaultAsync(cancellationToken))
            : null;

        var auditLog = new TenantAuditLog
        {
            Id = Guid.NewGuid(),
            TenantId = tenant.Id,
            EventType = TenantAuditEventTypes.Created,
            Description = $"Tenant '{tenant.Name}' creado con plan '{plan.Name}'",
            OldValue = null,
            NewValue = $"Plan: {plan.Name}, Admin: {request.AdminEmail}",
            Reason = null,
            PerformedById = _currentUserService.UserId,
            PerformedByEmail = performedByEmail,
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.TenantAuditLogs.Add(auditLog);

        await _context.SaveChangesAsync(cancellationToken);

        // 7. Send invitation email
        var invitationSent = false;
        try
        {
            var frontendUrl = _configuration["AppSettings:FrontendUrl"] ?? "http://localhost:4200";
            var invitationLink = $"{frontendUrl}/{tenant.Slug}/register/{invitationToken}";
            await _emailService.SendInvitationEmailAsync(
                request.AdminEmail,
                request.AdminFirstName,
                tenant.Name,
                invitationLink,
                cancellationToken);
            invitationSent = true;
        }
        catch
        {
            // Log but don't fail - email service might be down
        }

        var response = new CreateTenantResponse(
            Id: tenant.Id,
            Name: tenant.Name,
            Slug: tenant.Slug,
            Status: tenant.Status.ToString(),
            AdminInvitationSent: invitationSent
        );

        return Result<CreateTenantResponse>.Ok(response, "Tenant creado. Se envió invitación al administrador.");
    }
}
