using MediatR;
using SaasFactory.Application.Common.Models;

namespace SaasFactory.Application.Features.Profile.Commands.UpdateMyProfile;

public record UpdateMyProfileCommand(
    string FirstName,
    string LastName
) : IRequest<Result>;
