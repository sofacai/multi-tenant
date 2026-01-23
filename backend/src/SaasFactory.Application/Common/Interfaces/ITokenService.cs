using SaasFactory.Domain.Entities;

namespace SaasFactory.Application.Common.Interfaces;

public interface ITokenService
{
    string GenerateAccessToken(User user, Tenant? tenant);
    string GenerateRefreshToken();
    (Guid userId, Guid? tenantId) ValidateAccessToken(string token);
}
