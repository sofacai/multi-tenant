using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Auth.Commands.ForgotPassword;

public class ForgotPasswordCommandHandler : IRequestHandler<ForgotPasswordCommand, Result>
{
    private readonly IApplicationDbContext _context;
    private readonly IEmailService _emailService;
    private readonly IDateTimeService _dateTimeService;
    private readonly IConfiguration _configuration;

    public ForgotPasswordCommandHandler(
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

    public async Task<Result> Handle(ForgotPasswordCommand request, CancellationToken cancellationToken)
    {
        // Always return success to prevent email enumeration
        const string successMessage = "Si el email existe, recibirás instrucciones para restablecer tu contraseña";

        // 1. Find tenant
        var tenant = await _context.Tenants
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Slug == request.Slug, cancellationToken);

        if (tenant == null || tenant.Status != TenantStatus.Active)
        {
            return Result.Ok(successMessage);
        }

        // 2. Find user
        var user = await _context.Users
            .FirstOrDefaultAsync(u =>
                u.TenantId == tenant.Id &&
                u.Email.ToLower() == request.Email.ToLower() &&
                u.Status == UserStatus.Active,
                cancellationToken);

        if (user == null)
        {
            return Result.Ok(successMessage);
        }

        // 3. Create password reset token (using Invitation entity with special type)
        // We'll store it as an invitation with a special token prefix
        var resetToken = $"PWD_{Guid.NewGuid():N}";

        var invitation = new Invitation
        {
            TenantId = tenant.Id,
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Role = user.Role,
            Token = resetToken,
            ExpiresAt = _dateTimeService.UtcNow.AddHours(1), // 1 hour expiry
            InvitedById = user.Id, // Self-invited for password reset
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.Invitations.Add(invitation);
        await _context.SaveChangesAsync(cancellationToken);

        // 4. Send email
        var frontendUrl = _configuration["AppSettings:FrontendUrl"] ?? "http://localhost:4200";
        var resetLink = $"{frontendUrl}/reset-password?token={resetToken}&slug={tenant.Slug}";

        try
        {
            await _emailService.SendPasswordResetEmailAsync(
                user.Email,
                user.FirstName,
                resetLink,
                cancellationToken);
        }
        catch
        {
            // Log but don't fail - email service might be down
        }

        return Result.Ok(successMessage);
    }
}
