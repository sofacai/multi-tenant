using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Features.Dashboard.Queries.GetAdminDashboard;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/admin/dashboard")]
[Authorize(Roles = "SuperAdmin")]
public class AdminDashboardController : BaseApiController
{
    /// <summary>
    /// Get admin dashboard stats and data
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetDashboard()
    {
        var query = new GetAdminDashboardQuery();
        var result = await Mediator.Send(query);
        return Ok(result);
    }
}
