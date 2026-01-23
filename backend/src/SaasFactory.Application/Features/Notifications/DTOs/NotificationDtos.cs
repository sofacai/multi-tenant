namespace SaasFactory.Application.Features.Notifications.DTOs;

public record NotificationDto(
    Guid Id,
    string Type,
    string Title,
    string Message,
    string? Data,
    bool IsRead,
    DateTime CreatedAt
);

public record NotificationCountDto(
    int UnreadCount
);
