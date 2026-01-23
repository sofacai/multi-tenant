using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Profile.Commands.ChangePassword;

public record ChangePasswordCommand(
    string CurrentPassword,
    string NewPassword
) : IRequest<Result>;
