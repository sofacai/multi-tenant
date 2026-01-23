using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Tenants.Commands.ChangeTenantPlan;

public class ChangeTenantPlanCommandHandler : IRequestHandler<ChangeTenantPlanCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;
    private readonly ICurrentUserService _currentUserService;

    public ChangeTenantPlanCommandHandler(
        IApplicationDbContext context,
        IDateTimeService dateTimeService,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
        _currentUserService = currentUserService;
    }

    public async Task<Result> Handle(ChangeTenantPlanCommand request, CancellationToken cancellationToken)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Plan)
            .FirstOrDefaultAsync(t => t.Id == request.TenantId, cancellationToken);

        if (tenant == null)
        {
            return Result.Fail("Tenant no encontrado");
        }

        var newPlan = await _context.Plans
            .FirstOrDefaultAsync(p => p.Id == request.NewPlanId && p.IsActive, cancellationToken);

        if (newPlan == null)
        {
            return Result.Fail("Plan no encontrado o inactivo");
        }

        var oldPlanId = tenant.PlanId;
        var oldPlanName = tenant.Plan?.Name ?? "Sin plan";

        // No hacer nada si el plan es el mismo
        if (oldPlanId == request.NewPlanId)
        {
            return Result.Ok("El plan ya es el mismo");
        }

        // Cambiar el plan
        tenant.PlanId = request.NewPlanId;
        tenant.UpdatedAt = _dateTimeService.UtcNow;

        // Actualizar o crear suscripción
        var subscription = await _context.Subscriptions
            .FirstOrDefaultAsync(s => s.TenantId == tenant.Id && s.Status == SubscriptionStatus.Active, cancellationToken);

        if (subscription != null)
        {
            subscription.PlanId = request.NewPlanId;
            subscription.UpdatedAt = _dateTimeService.UtcNow;
        }
        else
        {
            subscription = new Subscription
            {
                Id = Guid.NewGuid(),
                TenantId = tenant.Id,
                PlanId = request.NewPlanId,
                Status = SubscriptionStatus.Active,
                CurrentPeriodStart = _dateTimeService.UtcNow,
                CurrentPeriodEnd = _dateTimeService.UtcNow.AddMonths(1),
                CreatedAt = _dateTimeService.UtcNow,
                UpdatedAt = _dateTimeService.UtcNow
            };
            _context.Subscriptions.Add(subscription);
        }

        // Obtener info del usuario que realiza el cambio
        var performedByEmail = _currentUserService.UserId.HasValue
            ? (await _context.Users.AsNoTracking()
                .Where(u => u.Id == _currentUserService.UserId.Value)
                .Select(u => u.Email)
                .FirstOrDefaultAsync(cancellationToken))
            : null;

        // Crear registro de auditoría
        var tenantAuditLog = new TenantAuditLog
        {
            Id = Guid.NewGuid(),
            TenantId = tenant.Id,
            EventType = TenantAuditEventTypes.PlanChange,
            Description = $"Plan cambiado de '{oldPlanName}' a '{newPlan.Name}'",
            OldValue = $"{oldPlanId}|{oldPlanName}",
            NewValue = $"{newPlan.Id}|{newPlan.Name}",
            Reason = request.Reason,
            PerformedById = _currentUserService.UserId,
            PerformedByEmail = performedByEmail,
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.TenantAuditLogs.Add(tenantAuditLog);

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok($"Plan cambiado a '{newPlan.Name}'");
    }
}
