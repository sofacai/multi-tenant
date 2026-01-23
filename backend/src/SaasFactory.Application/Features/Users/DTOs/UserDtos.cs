using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Users.DTOs;

public record UserDto(
    Guid Id,
    string Email,
    string FirstName,
    string LastName,
    string Role,
    string Status,
    DateTime? LastLoginAt,
    DateTime CreatedAt
);

public record UserDetailDto(
    Guid Id,
    string Email,
    string FirstName,
    string LastName,
    string Role,
    string Status,
    string? AvatarUrl,
    bool EmailVerified,
    DateTime? LastLoginAt,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record InviteUserRequest(
    string Email,
    string FirstName,
    string LastName,
    UserRole Role
);

public record UpdateUserRequest(
    string FirstName,
    string LastName
);

public record UpdateUserRoleRequest(
    UserRole Role
);

public record InvitationDto(
    Guid Id,
    string Email,
    string? FirstName,
    string? LastName,
    string Role,
    DateTime ExpiresAt,
    bool IsExpired,
    bool IsAccepted,
    string? InvitedByName,
    DateTime CreatedAt
);
