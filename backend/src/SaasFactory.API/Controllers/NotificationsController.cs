using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Features.Notifications.Commands.MarkAllAsRead;
using SaasFactory.Application.Features.Notifications.Commands.MarkAsRead;
using SaasFactory.Application.Features.Notifications.Queries.GetMyNotifications;
using SaasFactory.Application.Features.Notifications.Queries.GetUnreadCount;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/notifications")]
[Authorize]
public class NotificationsController : BaseApiController
{
    /// <summary>
    /// Get my notifications (paginated)
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetNotifications(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] bool? unreadOnly = false)
    {
        var query = new GetMyNotificationsQuery(page, pageSize, unreadOnly);
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    /// <summary>
    /// Get unread notification count
    /// </summary>
    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var query = new GetUnreadCountQuery();
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    /// <summary>
    /// Mark notification as read
    /// </summary>
    [HttpPatch("{id:guid}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var command = new MarkAsReadCommand(id);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Mark all notifications as read
    /// </summary>
    [HttpPost("mark-all-read")]
    public async Task<IActionResult> MarkAllAsRead()
    {
        var command = new MarkAllAsReadCommand();
        var result = await Mediator.Send(command);
        return Ok(result);
    }
}
