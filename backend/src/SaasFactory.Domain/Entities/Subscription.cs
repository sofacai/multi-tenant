using SaasFactory.Domain.Common;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Domain.Entities;

public class Subscription : BaseEntity
{
    public Guid TenantId { get; set; }
    public Guid PlanId { get; set; }
    public SubscriptionStatus Status { get; set; } = SubscriptionStatus.Active;
    public DateTime CurrentPeriodStart { get; set; }
    public DateTime CurrentPeriodEnd { get; set; }
    public DateTime? CanceledAt { get; set; }
    public string? CancelReason { get; set; }

    // Computed
    public bool IsActive => Status == SubscriptionStatus.Active || Status == SubscriptionStatus.Trialing;
    public int DaysUntilRenewal => (CurrentPeriodEnd - DateTime.UtcNow).Days;

    // Navigation
    public Tenant Tenant { get; set; } = null!;
    public Plan Plan { get; set; } = null!;
}
