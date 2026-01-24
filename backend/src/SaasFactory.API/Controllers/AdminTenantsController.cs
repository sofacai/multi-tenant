using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Features.Tenants.Commands.ChangeTenantAdmin;
using SaasFactory.Application.Features.Tenants.Commands.ChangeTenantPlan;
using SaasFactory.Application.Features.Tenants.Commands.CreateTenant;
using SaasFactory.Application.Features.Tenants.Commands.ResetAdminPassword;
using SaasFactory.Application.Features.Tenants.Commands.UpdateTenant;
using SaasFactory.Application.Features.Tenants.Commands.UpdateTenantStatus;
using SaasFactory.Application.Features.Tenants.DTOs;
using SaasFactory.Application.Features.Tenants.Queries.GetTenantAuditLog;
using SaasFactory.Application.Features.Tenants.Queries.GetTenantById;
using SaasFactory.Application.Features.Tenants.Queries.GetTenants;
using SaasFactory.Domain.Enums;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/admin/tenants")]
[Authorize(Roles = "SuperAdmin")]
public class AdminTenantsController : BaseApiController
{
    /// <summary>
    /// Get all tenants (paginated)
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetTenants(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        [FromQuery] TenantStatus? status = null,
        [FromQuery] string sortBy = "createdAt",
        [FromQuery] string sortOrder = "desc")
    {
        var query = new GetTenantsQuery(page, pageSize, search, status, sortBy, sortOrder);
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    /// <summary>
    /// Get tenant by ID
    /// </summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetTenant(Guid id)
    {
        var query = new GetTenantByIdQuery(id);
        var result = await Mediator.Send(query);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Create a new tenant with admin
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateTenant([FromBody] CreateTenantRequest request)
    {
        var command = new CreateTenantCommand(
            request.Name,
            request.Slug,
            request.AdminEmail,
            request.AdminFirstName,
            request.AdminLastName,
            request.PlanId,
            request.IsTrialMonth
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Created($"/api/v1/admin/tenants/{result.Data!.Id}", result);
    }

    /// <summary>
    /// Update tenant
    /// </summary>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateTenant(Guid id, [FromBody] UpdateTenantRequest request)
    {
        var command = new UpdateTenantCommand(
            id,
            request.Name,
            request.LogoUrl,
            request.PrimaryColor,
            request.SecondaryColor,
            request.Address,
            request.Phone,
            request.Email
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Update tenant status (activate/deactivate/suspend)
    /// </summary>
    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateTenantStatus(Guid id, [FromBody] UpdateTenantStatusRequest request)
    {
        var command = new UpdateTenantStatusCommand(id, request.Status, request.Reason);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Change tenant plan
    /// </summary>
    [HttpPatch("{id:guid}/plan")]
    public async Task<IActionResult> ChangeTenantPlan(Guid id, [FromBody] ChangeTenantPlanRequest request)
    {
        var command = new ChangeTenantPlanCommand(id, request.NewPlanId, request.Reason);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Get tenant audit log / history
    /// </summary>
    [HttpGet("{id:guid}/audit-log")]
    public async Task<IActionResult> GetTenantAuditLog(
        Guid id,
        [FromQuery] string? eventType = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = new GetTenantAuditLogQuery(id, eventType, page, pageSize);
        var result = await Mediator.Send(query);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Change tenant admin
    /// </summary>
    [HttpPatch("{id:guid}/admin")]
    public async Task<IActionResult> ChangeTenantAdmin(Guid id, [FromBody] ChangeTenantAdminRequest request)
    {
        var command = new ChangeTenantAdminCommand(id, request.Email, request.FirstName, request.LastName);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Reset admin password
    /// </summary>
    [HttpPatch("{id:guid}/admin/password")]
    public async Task<IActionResult> ResetAdminPassword(Guid id, [FromBody] ResetAdminPasswordRequest request)
    {
        var command = new ResetAdminPasswordCommand(id, request.NewPassword);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Resend admin invitation
    /// </summary>
    [HttpPost("{id:guid}/admin/resend-invitation")]
    public async Task<IActionResult> ResendAdminInvitation(Guid id, [FromBody] ResendAdminInvitationRequest request)
    {
        var command = new Application.Features.Tenants.Commands.ResendAdminInvitation.ResendAdminInvitationCommand(id, request.InvitationId);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }
}

public record ChangeTenantPlanRequest(Guid NewPlanId, string? Reason);
public record ChangeTenantAdminRequest(string Email, string FirstName, string LastName);
public record ResetAdminPasswordRequest(string NewPassword);
public record ResendAdminInvitationRequest(Guid InvitationId);
