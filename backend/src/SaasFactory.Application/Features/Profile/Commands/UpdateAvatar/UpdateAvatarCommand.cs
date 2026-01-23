using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Profile.Commands.UpdateAvatar;

public record UpdateAvatarCommand(string AvatarUrl) : IRequest<Result>;
