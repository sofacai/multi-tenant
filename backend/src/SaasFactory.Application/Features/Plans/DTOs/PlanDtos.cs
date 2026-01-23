namespace SaasFactory.Application.Features.Plans.DTOs;

public record PlanDto(
    Guid Id,
    string Name,
    string? Description,
    decimal Price,
    string Currency,
    string BillingPeriod,
    int MaxUsers,
    int? MaxClients,
    string? Features,
    bool IsActive,
    int SortOrder,
    DateTime CreatedAt
);

public record PlanSummaryDto(
    Guid Id,
    string Name,
    decimal Price,
    string BillingPeriod,
    int MaxUsers,
    bool IsActive,
    int ActiveSubscriptions
);

public record CreatePlanRequest(
    string Name,
    string? Description,
    decimal Price,
    string Currency,
    string BillingPeriod,
    int MaxUsers,
    int? MaxClients,
    string? Features,
    int SortOrder
);

public record UpdatePlanRequest(
    string Name,
    string? Description,
    decimal Price,
    string Currency,
    string BillingPeriod,
    int MaxUsers,
    int? MaxClients,
    string? Features,
    int SortOrder,
    bool IsActive
);
