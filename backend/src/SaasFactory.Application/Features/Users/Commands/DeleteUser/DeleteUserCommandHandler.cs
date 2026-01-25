using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Users.Commands.DeleteUser;

public class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;
    private readonly ICurrentUserService _currentUserService;
    private readonly IDateTimeService _dateTimeService;

    public DeleteUserCommandHandler(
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

    public async Task<Result> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result.Fail("Tenant no identificado");
        }

        // Cannot delete yourself
        if (request.UserId == _currentUserService.UserId)
        {
            return Result.Fail("No puedes eliminarte a ti mismo");
        }

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == request.UserId && u.TenantId == tenantId.Value, cancellationToken);

        if (user == null)
        {
            return Result.Fail("Usuario no encontrado");
        }

        // Cannot delete SuperAdmin
        if (user.Role == UserRole.SuperAdmin)
        {
            return Result.Fail("No puedes eliminar a un SuperAdmin");
        }

        // Soft delete - set DeletedAt timestamp
        user.DeletedAt = _dateTimeService.UtcNow;
        user.UpdatedAt = _dateTimeService.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok("Usuario eliminado exitosamente");
    }
}
