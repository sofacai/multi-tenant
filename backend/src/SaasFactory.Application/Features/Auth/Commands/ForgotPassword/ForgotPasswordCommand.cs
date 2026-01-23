using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Auth.Commands.ForgotPassword;

public record ForgotPasswordCommand(string Slug, string Email) : IRequest<Result>;
