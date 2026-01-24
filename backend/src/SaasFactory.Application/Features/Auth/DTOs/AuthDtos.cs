namespace SaasFactory.Application.Features.Auth.DTOs;

public record LoginRequest(string Email, string Password);

public record LoginResponse(
    string AccessToken,
    string RefreshToken,
    int ExpiresIn,
    UserDto User
);

public record RegisterRequest(
    string FirstName,
    string LastName,
    string Password,
    string ConfirmPassword
);

public record UserDto(
    Guid Id,
    string Email,
    string FirstName,
    string LastName,
    string Role,
    TenantDto? Tenant
);

public record TenantDto(
    Guid Id,
    string Name,
    string Slug
);

public record RefreshTokenRequest(string RefreshToken);

public record ForgotPasswordRequest(string Email);

public record ResetPasswordRequest(
    string Token,
    string Password,
    string ConfirmPassword
);

public record GoogleLoginRequest(
    string IdToken,
    string? InvitationToken = null
);
