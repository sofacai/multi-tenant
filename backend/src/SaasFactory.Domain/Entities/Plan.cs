using SaasFactory.Domain.Common;

namespace SaasFactory.Domain.Entities;

public class Plan : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public string Currency { get; set; } = "USD";
    public string BillingPeriod { get; set; } = "monthly";
    public int MaxUsers { get; set; }
    public int? MaxClients { get; set; }
    public string? Features { get; set; } // JSON
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }

    // Navigation
    public ICollection<Tenant> Tenants { get; set; } = new List<Tenant>();
    public ICollection<Subscription> Subscriptions { get; set; } = new List<Subscription>();
}
