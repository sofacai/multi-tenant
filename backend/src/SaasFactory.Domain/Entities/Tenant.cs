using SaasFactory.Domain.Common;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Domain.Entities;

public class Tenant : BaseEntity, ISoftDelete
{
    public Guid PlanId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public TenantStatus Status { get; set; } = TenantStatus.PendingRegistration;
    public string? LogoUrl { get; set; }
    public string? PrimaryColor { get; set; }
    public string? SecondaryColor { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string Timezone { get; set; } = "UTC";
    public DateTime? AdminConfirmedAt { get; set; }  // Fecha cuando el admin confirmo su registro
    public DateTime? DeletedAt { get; set; }

    // Navigation
    public Plan Plan { get; set; } = null!;
    public Subscription? Subscription { get; set; }
    public ICollection<User> Users { get; set; } = new List<User>();
    public ICollection<Invitation> Invitations { get; set; } = new List<Invitation>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}
