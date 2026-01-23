using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Users.Commands.UpdateUserRole;

public class UpdateUserRoleCommandHandler : IRequestHandler<UpdateUserRoleCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;
    private readonly ICurrentUserService _currentUserService;
    private readonly IDateTimeService _dateTimeService;

    public UpdateUserRoleCommandHandler(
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

    public async Task<Result> Handle(UpdateUserRoleCommand request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result.Fail("Tenant no identificado");
        }

        // Cannot change own role
        if (request.UserId == _currentUserService.UserId)
        {
            return Result.Fail("No puedes cambiar tu propio rol");
        }

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == request.UserId && u.TenantId == tenantId.Value, cancellationToken);

        if (user == null)
        {
            return Result.Fail("Usuario no encontrado");
        }

        // Cannot change SuperAdmin role
        if (user.Role == UserRole.SuperAdmin)
        {
            return Result.Fail("No puedes cambiar el rol de un SuperAdmin");
        }

        user.Role = request.Role;
        user.UpdatedAt = _dateTimeService.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok("Rol actualizado exitosamente");
    }
}
