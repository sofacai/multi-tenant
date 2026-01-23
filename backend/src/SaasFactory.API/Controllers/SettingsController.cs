using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Features.Settings.Commands.UpdateTenantSettings;
using SaasFactory.Application.Features.Settings.DTOs;
using SaasFactory.Application.Features.Settings.Queries.GetTenantSettings;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/settings")]
[Authorize]
public class SettingsController : BaseApiController
{
    /// <summary>
    /// Get current tenant settings
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetSettings()
    {
        var query = new GetTenantSettingsQuery();
        var result = await Mediator.Send(query);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Update tenant settings (Admin only)
    /// </summary>
    [HttpPut]
    [Authorize(Roles = "Admin,SuperAdmin")]
    public async Task<IActionResult> UpdateSettings([FromBody] UpdateTenantSettingsRequest request)
    {
        var command = new UpdateTenantSettingsCommand(
            request.Name,
            request.LogoUrl,
            request.PrimaryColor,
            request.SecondaryColor,
            request.Address,
            request.Email,
            request.Timezone
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }
}
