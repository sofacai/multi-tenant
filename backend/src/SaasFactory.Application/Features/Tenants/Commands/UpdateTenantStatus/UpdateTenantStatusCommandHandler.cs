using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;

namespace SaasFactory.Application.Features.Tenants.Commands.UpdateTenantStatus;

public class UpdateTenantStatusCommandHandler : IRequestHandler<UpdateTenantStatusCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly IDateTimeService _dateTimeService;
    private readonly ICurrentUserService _currentUserService;

    public UpdateTenantStatusCommandHandler(
        IApplicationDbContext context,
        IDateTimeService dateTimeService,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _dateTimeService = dateTimeService;
        _currentUserService = currentUserService;
    }

    public async Task<Result> Handle(UpdateTenantStatusCommand request, CancellationToken cancellationToken)
    {
        var tenant = await _context.Tenants
            .FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken);

        if (tenant == null)
        {
            return Result.Fail("Tenant no encontrado");
        }

        var oldStatus = tenant.Status;

        // No hacer nada si el estado es el mismo
        if (oldStatus == request.Status)
        {
            return Result.Ok("El estado ya es el mismo");
        }

        tenant.Status = request.Status;
        tenant.UpdatedAt = _dateTimeService.UtcNow;

        // Obtener info del usuario que realiza el cambio
        var performedByEmail = _currentUserService.UserId.HasValue
            ? (await _context.Users.AsNoTracking()
                .Where(u => u.Id == _currentUserService.UserId.Value)
                .Select(u => u.Email)
                .FirstOrDefaultAsync(cancellationToken))
            : null;

        // Crear registro de auditoría específico del tenant
        var tenantAuditLog = new TenantAuditLog
        {
            Id = Guid.NewGuid(),
            TenantId = tenant.Id,
            EventType = TenantAuditEventTypes.StatusChange,
            Description = $"Estado cambiado de {oldStatus} a {request.Status}",
            OldValue = oldStatus.ToString(),
            NewValue = request.Status.ToString(),
            Reason = request.Reason,
            PerformedById = _currentUserService.UserId,
            PerformedByEmail = performedByEmail,
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.TenantAuditLogs.Add(tenantAuditLog);

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok("Estado del tenant actualizado");
    }
}
