using SaasFactory.Domain.Common;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Domain.Entities;

public class User : BaseEntity, ISoftDelete
{
    public Guid? TenantId { get; set; } // Null = SuperAdmin
    public string Email { get; set; } = string.Empty;
    public string? PasswordHash { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public UserRole Role { get; set; } = UserRole.User;
    public UserStatus Status { get; set; } = UserStatus.Pending;
    public bool EmailVerified { get; set; }
    public string? OAuthProvider { get; set; }
    public string? OAuthId { get; set; }
    public DateTime? LastLoginAt { get; set; }
    public DateTime? DeletedAt { get; set; }

    // Computed
    public string FullName => $"{FirstName} {LastName}".Trim();
    public bool IsSuperAdmin => TenantId == null && Role == UserRole.SuperAdmin;

    // Navigation
    public Tenant? Tenant { get; set; }
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    public ICollection<Invitation> InvitationsSent { get; set; } = new List<Invitation>();
}
