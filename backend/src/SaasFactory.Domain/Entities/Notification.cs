using SaasFactory.Domain.Common;

namespace SaasFactory.Domain.Entities;

public class Notification : BaseEntity
{
    public Guid? TenantId { get; set; }
    public Guid UserId { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string? Data { get; set; } // JSON
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }

    // Navigation
    public User User { get; set; } = null!;
}
