namespace SaasFactory.Application.Features.Settings.DTOs;

public record TenantSettingsDto(
    Guid Id,
    string Name,
    string Slug,
    string? LogoUrl,
    string? PrimaryColor,
    string? SecondaryColor,
    string? Address,
    string? Phone,
    string? Email,
    string Timezone,
    string Status,
    PlanInfoDto Plan,
    SubscriptionInfoDto? Subscription
);

public record PlanInfoDto(
    Guid Id,
    string Name,
    decimal Price,
    int MaxUsers,
    int? MaxClients,
    string? Features
);

public record SubscriptionInfoDto(
    string Status,
    DateTime CurrentPeriodStart,
    DateTime CurrentPeriodEnd
);

public record UpdateTenantSettingsRequest(
    string Name,
    string? LogoUrl,
    string? PrimaryColor,
    string? SecondaryColor,
    string? Address,
    string? Phone,
    string? Email,
    string Timezone
);
