using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Tenants.Commands.ResetAdminPassword;

public record ResetAdminPasswordCommand(
    Guid TenantId,
    string NewPassword
) : IRequest<Result>;
