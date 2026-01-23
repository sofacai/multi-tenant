using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Auth.DTOs;

namespace SaasFactory.Application.Features.Auth.Commands.Login;

public record LoginCommand(string Slug, string Email, string Password) : IRequest<Result<LoginResponse>>;
