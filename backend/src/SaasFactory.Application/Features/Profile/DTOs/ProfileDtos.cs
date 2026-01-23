namespace SaasFactory.Application.Features.Profile.DTOs;

public record ProfileDto(
    Guid Id,
    string Email,
    string FirstName,
    string LastName,
    string? AvatarUrl,
    string Role,
    bool EmailVerified,
    string? TenantName,
    DateTime? LastLoginAt,
    DateTime CreatedAt
);

public record UpdateProfileRequest(
    string FirstName,
    string LastName
);

public record ChangePasswordRequest(
    string CurrentPassword,
    string NewPassword
);

public record UpdateAvatarRequest(
    string AvatarUrl
);
