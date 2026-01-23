using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Features.Invitations.Commands.CancelInvitation;
using SaasFactory.Application.Features.Invitations.Commands.ResendInvitation;
using SaasFactory.Application.Features.Invitations.Queries.GetInvitations;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/invitations")]
[Authorize(Roles = "Admin,SuperAdmin")]
public class InvitationsController : BaseApiController
{
    /// <summary>
    /// Get all invitations for the tenant
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetInvitations([FromQuery] bool pendingOnly = true)
    {
        var query = new GetInvitationsQuery(pendingOnly);
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    /// <summary>
    /// Resend invitation email
    /// </summary>
    [HttpPost("{id:guid}/resend")]
    public async Task<IActionResult> ResendInvitation(Guid id)
    {
        var command = new ResendInvitationCommand(id);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Cancel invitation
    /// </summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> CancelInvitation(Guid id)
    {
        var command = new CancelInvitationCommand(id);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }
}
