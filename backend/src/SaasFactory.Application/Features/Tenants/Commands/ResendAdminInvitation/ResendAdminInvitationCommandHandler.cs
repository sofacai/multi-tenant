using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Tenants.Commands.ResendAdminInvitation;

public class ResendAdminInvitationCommandHandler : IRequestHandler<ResendAdminInvitationCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly IEmailService _emailService;
    private readonly IDateTimeService _dateTimeService;
    private readonly IConfiguration _configuration;

    public ResendAdminInvitationCommandHandler(
        IApplicationDbContext context,
        IEmailService emailService,
        IDateTimeService dateTimeService,
        IConfiguration configuration)
    {
        _context = context;
        _emailService = emailService;
        _dateTimeService = dateTimeService;
        _configuration = configuration;
    }

    public async Task<Result> Handle(ResendAdminInvitationCommand request, CancellationToken cancellationToken)
    {
        var invitation = await _context.Invitations
            .Include(i => i.Tenant)
            .FirstOrDefaultAsync(i => i.Id == request.InvitationId && i.TenantId == request.TenantId, cancellationToken);

        if (invitation == null)
        {
            return Result.Fail("Invitacion no encontrada");
        }

        if (invitation.AcceptedAt != null)
        {
            return Result.Fail("La invitacion ya fue aceptada");
        }

        // Generate new token and extend expiration
        invitation.Token = Guid.NewGuid().ToString("N");
        invitation.ExpiresAt = _dateTimeService.UtcNow.AddDays(7);

        await _context.SaveChangesAsync(cancellationToken);

        // Resend email
        try
        {
            var frontendUrl = _configuration["AppSettings:FrontendUrl"] ?? "http://localhost:4200";
            var invitationLink = $"{frontendUrl}/{invitation.Tenant.Slug}/register/{invitation.Token}";
            await _emailService.SendInvitationEmailAsync(
                invitation.Email,
                invitation.FirstName ?? "Usuario",
                invitation.Tenant.Name,
                invitationLink,
                cancellationToken);
        }
        catch
        {
            return Result.Fail("Invitacion actualizada pero el email no pudo ser enviado");
        }

        return Result.Ok("Invitacion reenviada exitosamente");
    }
}
