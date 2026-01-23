using MediatR;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Notifications.DTOs;

namespace SaasFactory.Application.Features.Notifications.Queries.GetUnreadCount;

public class GetUnreadCountQueryHandler : IRequestHandler<GetUnreadCountQuery, Result<NotificationCountDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetUnreadCountQueryHandler(
        IApplicationDbContext context,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<NotificationCountDto>> Handle(GetUnreadCountQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;
        if (!userId.HasValue)
        {
            return Result<NotificationCountDto>.Fail("Usuario no autenticado");
        }

        var unreadCount = await _context.Notifications
            .Where(n => n.UserId == userId.Value && !n.IsRead)
            .CountAsync(cancellationToken);

        return Result<NotificationCountDto>.Ok(new NotificationCountDto(unreadCount));
    }
}
