using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Notifications.Commands.MarkAllAsRead;

public record MarkAllAsReadCommand : IRequest<Result<int>>;
