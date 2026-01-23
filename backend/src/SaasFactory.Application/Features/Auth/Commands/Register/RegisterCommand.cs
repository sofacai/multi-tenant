using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Auth.DTOs;

namespace SaasFactory.Application.Features.Auth.Commands.Register;

public record RegisterCommand(
    string Slug,
    string Token,
    string FirstName,
    string LastName,
    string Password
) : IRequest<Result<LoginResponse>>;
