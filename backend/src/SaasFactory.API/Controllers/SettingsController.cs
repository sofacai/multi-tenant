using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Invoices.Queries.GetMyInvoices;
using SaasFactory.Application.Features.Settings.Commands.UpdateTenantSettings;
using SaasFactory.Application.Features.Settings.DTOs;
using SaasFactory.Application.Features.Settings.Queries.GetTenantSettings;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/settings")]
[Authorize]
public class SettingsController : BaseApiController
{
    private readonly ICurrentTenantService _currentTenantService;
    private readonly IWebHostEnvironment _environment;

    public SettingsController(ICurrentTenantService currentTenantService, IWebHostEnvironment environment)
    {
        _currentTenantService = currentTenantService;
        _environment = environment;
    }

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
            request.Phone,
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

    /// <summary>
    /// Upload tenant logo
    /// </summary>
    [HttpPost("logo")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    public async Task<IActionResult> UploadLogo(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(Result<string>.Fail("No se proporcionó ningún archivo"));
        }

        // Validate file type
        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(extension))
        {
            return BadRequest(Result<string>.Fail("Tipo de archivo no permitido. Use JPG, PNG, GIF o WebP"));
        }

        // Validate file size (max 2MB)
        if (file.Length > 2 * 1024 * 1024)
        {
            return BadRequest(Result<string>.Fail("El archivo no puede superar 2MB"));
        }

        var tenantSlug = _currentTenantService.TenantSlug ?? "default";
        var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"), "uploads", "logos");

        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        var fileName = $"{tenantSlug}-logo-{DateTime.UtcNow:yyyyMMddHHmmss}{extension}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var logoUrl = $"/uploads/logos/{fileName}";
        return Ok(Result<string>.Ok(logoUrl, "Logo subido exitosamente"));
    }

    /// <summary>
    /// Get billing/invoice history for current tenant
    /// </summary>
    [HttpGet("billing")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetBillingHistory([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        var query = new GetMyInvoicesQuery(page, pageSize);
        var result = await Mediator.Send(query);
        return Ok(result);
    }
}
