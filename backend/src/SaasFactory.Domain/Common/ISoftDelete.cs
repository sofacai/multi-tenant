namespace SaasFactory.Domain.Common;

public interface ISoftDelete
{
    DateTime? DeletedAt { get; set; }
    bool IsDeleted => DeletedAt.HasValue;
}
