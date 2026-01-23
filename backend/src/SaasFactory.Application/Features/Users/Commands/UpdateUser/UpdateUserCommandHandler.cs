using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Users.Commands.UpdateUser;

public class UpdateUserCommandHandler : IRequestHandler<UpdateUserCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;
    private readonly IDateTimeService _dateTimeService;

    public UpdateUserCommandHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _currentTenantService = currentTenantService;
        _dateTimeService = dateTimeService;
    }

    public async Task<Result> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result.Fail("Tenant no identificado");
        }

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == request.Id && u.TenantId == tenantId.Value, cancellationToken);

        if (user == null)
        {
            return Result.Fail("Usuario no encontrado");
        }

        user.FirstName = request.FirstName;
        user.LastName = request.LastName;
        user.UpdatedAt = _dateTimeService.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok("Usuario actualizado exitosamente");
    }
}
