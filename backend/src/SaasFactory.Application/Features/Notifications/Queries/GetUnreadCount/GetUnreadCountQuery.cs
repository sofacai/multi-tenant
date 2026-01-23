using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Notifications.DTOs;

namespace SaasFactory.Application.Features.Notifications.Queries.GetUnreadCount;

public record GetUnreadCountQuery : IRequest<Result<NotificationCountDto>>;
