using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Users.DTOs;

namespace SaasFactory.Application.Features.Invitations.Queries.GetInvitations;

public class GetInvitationsQueryHandler : IRequestHandler<GetInvitationsQuery, Result<List<InvitationDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;
    private readonly IDateTimeService _dateTimeService;

    public GetInvitationsQueryHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _currentTenantService = currentTenantService;
        _dateTimeService = dateTimeService;
    }

    public async Task<Result<List<InvitationDto>>> Handle(GetInvitationsQuery request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result<List<InvitationDto>>.Fail("Tenant no identificado");
        }

        var now = _dateTimeService.UtcNow;

        var query = _context.Invitations
            .Where(i => i.TenantId == tenantId.Value)
            .AsQueryable();

        if (request.PendingOnly)
        {
            query = query.Where(i => i.AcceptedAt == null && i.ExpiresAt > now);
        }

        var invitations = await query
            .OrderByDescending(i => i.CreatedAt)
            .Select(i => new InvitationDto(
                i.Id,
                i.Email,
                i.FirstName,
                i.LastName,
                i.Role.ToString(),
                i.ExpiresAt,
                i.ExpiresAt <= now,
                i.AcceptedAt != null,
                i.InvitedBy != null ? $"{i.InvitedBy.FirstName} {i.InvitedBy.LastName}" : null,
                i.CreatedAt
            ))
            .ToListAsync(cancellationToken);

        return Result<List<InvitationDto>>.Ok(invitations);
    }
}
