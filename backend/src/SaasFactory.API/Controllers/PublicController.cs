using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Domain.Enums;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/public")]
public class PublicController : ControllerBase
{
    private readonly IApplicationDbContext _context;

    public PublicController(IApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Check if a tenant exists (any status)
    /// </summary>
    [HttpGet("tenants/{slug}/exists")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CheckTenantExists(string slug)
    {
        var tenant = await _context.Tenants
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Slug == slug);

        if (tenant == null)
        {
            return NotFound(new { exists = false, message = "Tenant no encontrado" });
        }

        return Ok(new
        {
            exists = true,
            name = tenant.Name,
            slug = tenant.Slug,
            status = tenant.Status.ToString()
        });
    }
}
