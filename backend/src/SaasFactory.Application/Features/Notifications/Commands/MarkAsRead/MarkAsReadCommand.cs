using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Notifications.Commands.MarkAsRead;

public record MarkAsReadCommand(Guid NotificationId) : IRequest<Result>;
