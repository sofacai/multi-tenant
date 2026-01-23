using Microsoft.AspNetCore.Mvc;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new
        {
            Status = "Healthy",
            Timestamp = DateTime.UtcNow
        });
    }

    [HttpGet("ready")]
    public IActionResult Ready()
    {
        return Ok(new { Status = "Ready" });
    }

    [HttpGet("live")]
    public IActionResult Live()
    {
        return Ok(new { Status = "Live" });
    }
}
