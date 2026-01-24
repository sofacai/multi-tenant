using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Users.DTOs;

namespace SaasFactory.Application.Features.Users.Queries.GetUsers;

public class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, Result<PaginatedList<UserDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentTenantService _currentTenantService;

    public GetUsersQueryHandler(
        IApplicationDbContext context,
        ICurrentTenantService currentTenantService)
    {
        _context = context;
        _currentTenantService = currentTenantService;
    }

    public async Task<Result<PaginatedList<UserDto>>> Handle(GetUsersQuery request, CancellationToken cancellationToken)
    {
        var tenantId = _currentTenantService.TenantId;
        if (!tenantId.HasValue)
        {
            return Result<PaginatedList<UserDto>>.Fail("Tenant no identificado");
        }

        // Get registered users
        var usersQuery = _context.Users
            .Where(u => u.TenantId == tenantId.Value)
            .AsQueryable();

        // Get pending invitations (not accepted)
        var invitationsQuery = _context.Invitations
            .Where(i => i.TenantId == tenantId.Value && i.AcceptedAt == null)
            .AsQueryable();

        // Apply search filter
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            usersQuery = usersQuery.Where(u =>
                u.Email.ToLower().Contains(search) ||
                u.FirstName.ToLower().Contains(search) ||
                u.LastName.ToLower().Contains(search)
            );
            invitationsQuery = invitationsQuery.Where(i =>
                i.Email.ToLower().Contains(search) ||
                (i.FirstName != null && i.FirstName.ToLower().Contains(search)) ||
                (i.LastName != null && i.LastName.ToLower().Contains(search))
            );
        }

        // Apply status filter
        if (request.Status.HasValue)
        {
            usersQuery = usersQuery.Where(u => u.Status == request.Status.Value);
            // If filtering by Pending status, only show invitations
            if (request.Status.Value != Domain.Enums.UserStatus.Pending)
            {
                invitationsQuery = invitationsQuery.Where(i => false); // Exclude all invitations
            }
        }

        // Apply role filter
        if (request.Role.HasValue)
        {
            usersQuery = usersQuery.Where(u => u.Role == request.Role.Value);
            invitationsQuery = invitationsQuery.Where(i => i.Role == request.Role.Value);
        }

        // Project users to DTOs
        var users = await usersQuery
            .Select(u => new UserDto(
                u.Id,
                u.Email,
                u.FirstName,
                u.LastName,
                u.Role.ToString(),
                u.Status.ToString(),
                u.LastLoginAt,
                u.CreatedAt,
                null, // InvitationId
                null, // InvitationExpiresAt
                false // IsInvitationExpired
            ))
            .ToListAsync(cancellationToken);

        // Project invitations to UserDTOs (as Pending users)
        var now = DateTime.UtcNow;
        var pendingUsers = await invitationsQuery
            .Select(i => new UserDto(
                Guid.Empty, // No user ID yet
                i.Email,
                i.FirstName ?? "",
                i.LastName ?? "",
                i.Role.ToString(),
                "Pending",
                null, // LastLoginAt
                i.CreatedAt,
                i.Id, // InvitationId
                i.ExpiresAt, // InvitationExpiresAt
                i.ExpiresAt <= now // IsInvitationExpired
            ))
            .ToListAsync(cancellationToken);

        // Combine and sort
        var allUsers = users.Concat(pendingUsers)
            .OrderBy(u => u.Status == "Pending" ? 0 : 1) // Pending first
            .ThenBy(u => u.FirstName)
            .ThenBy(u => u.LastName)
            .ToList();

        // Get total count
        var totalCount = allUsers.Count;

        // Apply pagination
        var paginatedUsers = allUsers
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToList();

        var paginatedList = new PaginatedList<UserDto>(
            paginatedUsers,
            totalCount,
            request.Page,
            request.PageSize
        );

        return Result<PaginatedList<UserDto>>.Ok(paginatedList);
    }
}
