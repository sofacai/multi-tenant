using SaasFactory.Domain.Common;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Domain.Entities;

public class Invitation : BaseEntity, ITenantEntity
{
    public Guid TenantId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public UserRole Role { get; set; } = UserRole.User;
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public Guid? InvitedById { get; set; }
    public DateTime? AcceptedAt { get; set; }

    // Computed
    public bool IsExpired => DateTime.UtcNow >= ExpiresAt;
    public bool IsAccepted => AcceptedAt != null;
    public bool IsPending => !IsExpired && !IsAccepted;

    // Navigation
    public Tenant Tenant { get; set; } = null!;
    public User? InvitedBy { get; set; }
}
