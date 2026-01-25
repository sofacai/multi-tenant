using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Features.Users.Commands.DeleteUser;
using SaasFactory.Application.Features.Users.Commands.InviteUser;
using SaasFactory.Application.Features.Users.Commands.UpdateUser;
using SaasFactory.Application.Features.Users.Commands.UpdateUserRole;
using SaasFactory.Application.Features.Users.Commands.UpdateUserStatus;
using SaasFactory.Application.Features.Users.DTOs;
using SaasFactory.Application.Features.Users.Queries.GetUserById;
using SaasFactory.Application.Features.Users.Queries.GetUsers;
using SaasFactory.Domain.Enums;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/users")]
[Authorize]
public class UsersController : BaseApiController
{
    /// <summary>
    /// Get all users in the tenant (paginated)
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "Admin,SuperAdmin")]
    public async Task<IActionResult> GetUsers(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        [FromQuery] UserStatus? status = null,
        [FromQuery] UserRole? role = null)
    {
        var query = new GetUsersQuery(page, pageSize, search, status, role);
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    /// <summary>
    /// Get user by ID
    /// </summary>
    [HttpGet("{id:guid}")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    public async Task<IActionResult> GetUser(Guid id)
    {
        var query = new GetUserByIdQuery(id);
        var result = await Mediator.Send(query);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Invite a new user to the tenant
    /// </summary>
    [HttpPost("invite")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    public async Task<IActionResult> InviteUser([FromBody] InviteUserRequest request)
    {
        var command = new InviteUserCommand(
            request.Email,
            request.FirstName,
            request.LastName,
            request.Role
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Created($"/api/v1/invitations/{result.Data}", result);
    }

    /// <summary>
    /// Update user details
    /// </summary>
    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    public async Task<IActionResult> UpdateUser(Guid id, [FromBody] UpdateUserRequest request)
    {
        var command = new UpdateUserCommand(
            id,
            request.FirstName,
            request.LastName
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Update user role
    /// </summary>
    [HttpPatch("{id:guid}/role")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    public async Task<IActionResult> UpdateUserRole(Guid id, [FromBody] UpdateUserRoleRequest request)
    {
        var command = new UpdateUserRoleCommand(id, request.Role);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Activate or deactivate user
    /// </summary>
    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    public async Task<IActionResult> UpdateUserStatus(Guid id, [FromBody] UpdateUserStatusRequest request)
    {
        var command = new UpdateUserStatusCommand(id, request.Status);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Delete user (soft delete)
    /// </summary>
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    public async Task<IActionResult> DeleteUser(Guid id)
    {
        var command = new DeleteUserCommand(id);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }
}

public record UpdateUserStatusRequest(UserStatus Status);
