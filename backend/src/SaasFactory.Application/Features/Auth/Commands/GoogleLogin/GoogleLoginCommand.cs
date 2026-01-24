using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Auth.DTOs;

namespace SaasFactory.Application.Features.Auth.Commands.GoogleLogin;

public record GoogleLoginCommand(
    string Slug,
    string IdToken,
    string? InvitationToken = null
) : IRequest<Result<LoginResponse>>;
