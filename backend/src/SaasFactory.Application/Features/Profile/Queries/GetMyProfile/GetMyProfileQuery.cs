using MediatR;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Profile.DTOs;

namespace SaasFactory.Application.Features.Profile.Queries.GetMyProfile;

public record GetMyProfileQuery : IRequest<Result<ProfileDto>>;
