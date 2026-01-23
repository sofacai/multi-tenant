using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Features.Profile.Commands.ChangePassword;
using SaasFactory.Application.Features.Profile.Commands.UpdateAvatar;
using SaasFactory.Application.Features.Profile.Commands.UpdateMyProfile;
using SaasFactory.Application.Features.Profile.DTOs;
using SaasFactory.Application.Features.Profile.Queries.GetMyProfile;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/profile")]
[Authorize]
public class ProfileController : BaseApiController
{
    /// <summary>
    /// Get current user profile
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetProfile()
    {
        var query = new GetMyProfileQuery();
        var result = await Mediator.Send(query);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Update current user profile
    /// </summary>
    [HttpPut]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
    {
        var command = new UpdateMyProfileCommand(
            request.FirstName,
            request.LastName
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Change password
    /// </summary>
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        var command = new ChangePasswordCommand(
            request.CurrentPassword,
            request.NewPassword
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Update avatar URL
    /// </summary>
    [HttpPatch("avatar")]
    public async Task<IActionResult> UpdateAvatar([FromBody] UpdateAvatarRequest request)
    {
        var command = new UpdateAvatarCommand(request.AvatarUrl);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }
}
