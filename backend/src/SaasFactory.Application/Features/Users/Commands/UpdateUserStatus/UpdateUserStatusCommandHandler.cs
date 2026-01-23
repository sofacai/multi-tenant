using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Users.Commands.UpdateUserStatus;

public class UpdateUserStatusCommandHandler : IRequestHandler<UpdateUserStatusCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;
    private readonly ICurrentUserService _currentUserService;
    private readonly IDateTimeService _dateTimeService;

    public UpdateUserStatusCommandHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService,
        ICurrentUserService currentUserService,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _currentTenantService = currentTenantService;
        _currentUserService = currentUserService;
        _dateTimeService = dateTimeService;
    }

    public async Task<Result> Handle(UpdateUserStatusCommand request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result.Fail("Tenant no identificado");
        }

        // Cannot change own status
        if (request.UserId == _currentUserService.UserId)
        {
            return Result.Fail("No puedes cambiar tu propio estado");
        }

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == request.UserId && u.TenantId == tenantId.Value, cancellationToken);

        if (user == null)
        {
            return Result.Fail("Usuario no encontrado");
        }

        // Cannot deactivate SuperAdmin
        if (user.Role == UserRole.SuperAdmin)
        {
            return Result.Fail("No puedes cambiar el estado de un SuperAdmin");
        }

        user.Status = request.Status;
        user.UpdatedAt = _dateTimeService.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        var statusText = request.Status == UserStatus.Active ? "activado" : "desactivado";
        return Result.Ok($"Usuario {statusText} exitosamente");
    }
}
