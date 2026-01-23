using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;

namespace SaasFactory.Application.Features.Users.Commands.InviteUser;

public class InviteUserCommandHandler : IRequestHandler<InviteUserCommand, Result<Guid>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;
    private readonly ICurrentUserService _currentUserService;
    private readonly IEmailService _emailService;
    private readonly IDateTimeService _dateTimeService;
    private readonly IConfiguration _configuration;

    public InviteUserCommandHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService,
        ICurrentUserService currentUserService,
        IEmailService emailService,
        IDateTimeService dateTimeService,
        IConfiguration configuration)
    {
        _context = context;
        _currentTenantService = currentTenantService;
        _currentUserService = currentUserService;
        _emailService = emailService;
        _dateTimeService = dateTimeService;
        _configuration = configuration;
    }

    public async Task<Result<Guid>> Handle(InviteUserCommand request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result<Guid>.Fail("Tenant no identificado");
        }

        var email = request.Email.ToLower();

        // Check if user already exists in this tenant
        var existingUser = await _context.Users
            .AnyAsync(u => u.TenantId == tenantId.Value && u.Email == email, cancellationToken);

        if (existingUser)
        {
            return Result<Guid>.Fail("Ya existe un usuario con este email en el tenant");
        }

        // Check for pending invitation
        var pendingInvitation = await _context.Invitations
            .AnyAsync(i => i.TenantId == tenantId.Value &&
                          i.Email == email &&
                          i.AcceptedAt == null &&
                          i.ExpiresAt > _dateTimeService.UtcNow,
                     cancellationToken);

        if (pendingInvitation)
        {
            return Result<Guid>.Fail("Ya existe una invitación pendiente para este email");
        }

        // Get tenant for invitation email
        var tenant = await _context.Tenants
            .FirstOrDefaultAsync(t => t.Id == tenantId.Value, cancellationToken);

        if (tenant == null)
        {
            return Result<Guid>.Fail("Tenant no encontrado");
        }

        // Create invitation
        var invitationToken = Guid.NewGuid().ToString("N");
        var invitation = new Invitation
        {
            TenantId = tenantId.Value,
            Email = email,
            FirstName = request.FirstName,
            LastName = request.LastName,
            Role = request.Role,
            Token = invitationToken,
            ExpiresAt = _dateTimeService.UtcNow.AddDays(7),
            InvitedById = _currentUserService.UserId,
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.Invitations.Add(invitation);
        await _context.SaveChangesAsync(cancellationToken);

        // Send invitation email
        try
        {
            var frontendUrl = _configuration["AppSettings:FrontendUrl"] ?? "http://localhost:4200";
            var invitationLink = $"{frontendUrl}/{tenant.Slug}/register/{invitationToken}";
            await _emailService.SendInvitationEmailAsync(
                email,
                request.FirstName,
                tenant.Name,
                invitationLink,
                cancellationToken);
        }
        catch
        {
            // Log but don't fail - invitation is saved
        }

        return Result<Guid>.Ok(invitation.Id, "Invitación enviada exitosamente");
    }
}
