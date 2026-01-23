using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Invitations.Commands.CancelInvitation;

public class CancelInvitationCommandHandler : IRequestHandler<CancelInvitationCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;

    public CancelInvitationCommandHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService)
    {
        _context = context;
        _currentTenantService = currentTenantService;
    }

    public async Task<Result> Handle(CancelInvitationCommand request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result.Fail("Tenant no identificado");
        }

        var invitation = await _context.Invitations
            .FirstOrDefaultAsync(i => i.Id == request.InvitationId && i.TenantId == tenantId.Value, cancellationToken);

        if (invitation == null)
        {
            return Result.Fail("Invitación no encontrada");
        }

        if (invitation.AcceptedAt != null)
        {
            return Result.Fail("La invitación ya fue aceptada y no puede ser cancelada");
        }

        _context.Invitations.Remove(invitation);
        await _context.SaveChangesAsync(cancellationToken);

        return Result.Ok("Invitación cancelada exitosamente");
    }
}
