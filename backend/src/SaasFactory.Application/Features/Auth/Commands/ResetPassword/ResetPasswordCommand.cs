using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Auth.Commands.ResetPassword;

public record ResetPasswordCommand(
    string Slug,
    string Token,
    string Password
) : IRequest<Result>;
