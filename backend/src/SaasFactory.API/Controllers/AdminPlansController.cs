using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Features.Plans.Commands.CreatePlan;
using SaasFactory.Application.Features.Plans.Commands.UpdatePlan;
using SaasFactory.Application.Features.Plans.DTOs;
using SaasFactory.Application.Features.Plans.Queries.GetPlanById;
using SaasFactory.Application.Features.Plans.Queries.GetPlanDetail;
using SaasFactory.Application.Features.Plans.Queries.GetPlans;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/admin/plans")]
[Authorize(Roles = "SuperAdmin")]
public class AdminPlansController : BaseApiController
{
    /// <summary>
    /// Get all plans
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetPlans([FromQuery] bool? activeOnly = null)
    {
        var query = new GetPlansQuery(activeOnly);
        var result = await Mediator.Send(query);
        return Ok(result);
    }

    /// <summary>
    /// Get plan by ID (basic info)
    /// </summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetPlan(Guid id)
    {
        var query = new GetPlanByIdQuery(id);
        var result = await Mediator.Send(query);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Get plan detail with statistics
    /// </summary>
    [HttpGet("{id:guid}/detail")]
    public async Task<IActionResult> GetPlanDetail(Guid id)
    {
        var query = new GetPlanDetailQuery(id);
        var result = await Mediator.Send(query);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Create a new plan
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreatePlan([FromBody] CreatePlanRequest request)
    {
        var command = new CreatePlanCommand(
            request.Name,
            request.Description,
            request.Price,
            request.Currency,
            request.BillingPeriod,
            request.MaxUsers,
            request.MaxClients,
            request.Features,
            request.SortOrder
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Created($"/api/v1/admin/plans/{result.Data}", result);
    }

    /// <summary>
    /// Update plan
    /// </summary>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdatePlan(Guid id, [FromBody] UpdatePlanRequest request)
    {
        var command = new UpdatePlanCommand(
            id,
            request.Name,
            request.Description,
            request.Price,
            request.Currency,
            request.BillingPeriod,
            request.MaxUsers,
            request.MaxClients,
            request.Features,
            request.SortOrder,
            request.IsActive
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }
}
