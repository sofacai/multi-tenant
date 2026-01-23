using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Invitations.Commands.ResendInvitation;

public class ResendInvitationCommandHandler : IRequestHandler<ResendInvitationCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;
    private readonly IEmailService _emailService;
    private readonly IDateTimeService _dateTimeService;
    private readonly IConfiguration _configuration;

    public ResendInvitationCommandHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService,
        IEmailService emailService,
        IDateTimeService dateTimeService,
        IConfiguration configuration)
    {
        _context = context;
        _currentTenantService = currentTenantService;
        _emailService = emailService;
        _dateTimeService = dateTimeService;
        _configuration = configuration;
    }

    public async Task<Result> Handle(ResendInvitationCommand request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result.Fail("Tenant no identificado");
        }

        var invitation = await _context.Invitations
            .Include(i => i.Tenant)
            .FirstOrDefaultAsync(i => i.Id == request.InvitationId && i.TenantId == tenantId.Value, cancellationToken);

        if (invitation == null)
        {
            return Result.Fail("Invitación no encontrada");
        }

        if (invitation.AcceptedAt != null)
        {
            return Result.Fail("La invitación ya fue aceptada");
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
            return Result.Fail("Invitación actualizada pero el email no pudo ser enviado");
        }

        return Result.Ok("Invitación reenviada exitosamente");
    }
}
