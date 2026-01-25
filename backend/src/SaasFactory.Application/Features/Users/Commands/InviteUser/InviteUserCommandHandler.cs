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
    private readonly INotificationService _notificationService;

    public InviteUserCommandHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService,
        ICurrentUserService currentUserService,
        IEmailService emailService,
        IDateTimeService dateTimeService,
        IConfiguration configuration,
        INotificationService notificationService)
    {
        _context = context;
        _currentTenantService = currentTenantService;
        _currentUserService = currentUserService;
        _emailService = emailService;
        _dateTimeService = dateTimeService;
        _configuration = configuration;
        _notificationService = notificationService;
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

        // Get tenant with plan for invitation email and limit validation
        var tenant = await _context.Tenants
            .Include(t => t.Plan)
            .FirstOrDefaultAsync(t => t.Id == tenantId.Value, cancellationToken);

        if (tenant == null)
        {
            return Result<Guid>.Fail("Tenant no encontrado");
        }

        // Validate user limit (MaxUsers = 0 means unlimited)
        if (tenant.Plan != null && tenant.Plan.MaxUsers > 0)
        {
            var currentUsersCount = await _context.Users
                .CountAsync(u => u.TenantId == tenantId.Value && u.DeletedAt == null, cancellationToken);

            var pendingInvitationsCount = await _context.Invitations
                .CountAsync(i => i.TenantId == tenantId.Value &&
                                 i.AcceptedAt == null &&
                                 i.ExpiresAt > _dateTimeService.UtcNow, cancellationToken);

            var totalCount = currentUsersCount + pendingInvitationsCount;

            if (totalCount >= tenant.Plan.MaxUsers)
            {
                return Result<Guid>.Fail($"Has alcanzado el límite de {tenant.Plan.MaxUsers} usuarios de tu plan {tenant.Plan.Name}. Actualiza tu plan para agregar más usuarios.");
            }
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

        // Check user limit and send warnings if approaching
        if (tenant.Plan != null && tenant.Plan.MaxUsers > 0)
        {
            var currentUsersCount = await _context.Users
                .CountAsync(u => u.TenantId == tenantId.Value && u.DeletedAt == null, cancellationToken);

            var pendingInvitationsCount = await _context.Invitations
                .CountAsync(i => i.TenantId == tenantId.Value &&
                                 i.AcceptedAt == null &&
                                 i.ExpiresAt > _dateTimeService.UtcNow, cancellationToken);

            var totalCount = currentUsersCount + pendingInvitationsCount;
            var usagePercent = (double)totalCount / tenant.Plan.MaxUsers * 100;

            try
            {
                if (totalCount >= tenant.Plan.MaxUsers)
                {
                    // Notify tenant admins that limit is reached
                    await _notificationService.NotifyTenantAdminsAsync(
                        tenantId.Value,
                        NotificationTypes.UserLimitReached,
                        "Límite de usuarios alcanzado",
                        $"Has alcanzado el límite de {tenant.Plan.MaxUsers} usuarios de tu plan {tenant.Plan.Name}. Considera actualizar tu plan.",
                        System.Text.Json.JsonSerializer.Serialize(new { maxUsers = tenant.Plan.MaxUsers, currentUsers = totalCount, planName = tenant.Plan.Name }),
                        cancellationToken);
                }
                else if (usagePercent >= 80)
                {
                    // Notify tenant admins that they're approaching the limit
                    await _notificationService.NotifyTenantAdminsAsync(
                        tenantId.Value,
                        NotificationTypes.UserLimitWarning,
                        "Acercándose al límite de usuarios",
                        $"Has utilizado {totalCount} de {tenant.Plan.MaxUsers} usuarios ({usagePercent:F0}%). Considera actualizar tu plan.",
                        System.Text.Json.JsonSerializer.Serialize(new { maxUsers = tenant.Plan.MaxUsers, currentUsers = totalCount, usagePercent, planName = tenant.Plan.Name }),
                        cancellationToken);
                }
            }
            catch
            {
                // Log but don't fail
            }
        }

        return Result<Guid>.Ok(invitation.Id, "Invitación enviada exitosamente");
    }
}
