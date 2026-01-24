using SaasFactory.Domain.Enums;

namespace SaasFactory.Application.Features.Tenants.DTOs;

public record TenantListItemDto(
    Guid Id,
    string Name,
    string Slug,
    TenantStatus Status,
    PlanSummaryDto Plan,
    string AdminEmail,
    int UsersCount,
    DateTime CreatedAt
);

public record TenantDetailDto(
    Guid Id,
    string Name,
    string Slug,
    TenantStatus Status,
    string? LogoUrl,
    string? PrimaryColor,
    string? SecondaryColor,
    string? Address,
    string? Phone,
    string? Email,
    PlanSummaryDto Plan,
    SubscriptionSummaryDto? Subscription,
    TenantAdminDto? Admin,
    PendingAdminDto? PendingAdmin,
    int UsersCount,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record TenantAdminDto(
    Guid Id,
    string Email,
    string FirstName,
    string LastName,
    DateTime CreatedAt
);

public record PendingAdminDto(
    Guid InvitationId,
    string Email,
    string? FirstName,
    string? LastName,
    DateTime ExpiresAt,
    bool IsExpired,
    DateTime CreatedAt
);

public record PlanSummaryDto(Guid Id, string Name);

public record SubscriptionSummaryDto(
    Guid Id,
    SubscriptionStatus Status,
    DateTime CurrentPeriodEnd
);

public record CreateTenantRequest(
    string Name,
    string Slug,
    string AdminEmail,
    string AdminFirstName,
    string AdminLastName,
    Guid PlanId,
    bool IsTrialMonth = false
);

public record UpdateTenantRequest(
    string Name,
    string? LogoUrl,
    string? PrimaryColor,
    string? SecondaryColor,
    string? Address,
    string? Phone,
    string? Email
);

public record UpdateTenantStatusRequest(
    TenantStatus Status,
    string? Reason
);
