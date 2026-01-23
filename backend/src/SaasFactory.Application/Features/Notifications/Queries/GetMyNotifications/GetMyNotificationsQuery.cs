using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Notifications.DTOs;

namespace SaasFactory.Application.Features.Notifications.Queries.GetMyNotifications;

public record GetMyNotificationsQuery(
    int Page = 1,
    int PageSize = 20,
    bool? UnreadOnly = false
) : IRequest<Result<PaginatedList<NotificationDto>>>;
