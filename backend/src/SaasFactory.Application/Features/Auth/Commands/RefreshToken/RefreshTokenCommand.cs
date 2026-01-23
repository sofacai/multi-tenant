using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Auth.DTOs;

namespace SaasFactory.Application.Features.Auth.Commands.RefreshToken;

public record RefreshTokenCommand(string Slug, string RefreshToken) : IRequest<Result<LoginResponse>>;
