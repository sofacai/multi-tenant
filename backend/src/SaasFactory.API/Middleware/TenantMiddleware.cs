using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Infrastructure.Persistence;

namespace SaasFactory.API.Middleware;

public class TenantMiddleware
{
    private readonly RequestDelegate _next;

    public TenantMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, ICurrentTenantService tenantService, ApplicationDbContext dbContext)
    {
        // 1. Try to get tenant from JWT claim (authenticated user)
        var tenantIdClaim = context.User.FindFirst("tenant_id")?.Value;
        var tenantSlugClaim = context.User.FindFirst("tenant_slug")?.Value;

        if (!string.IsNullOrEmpty(tenantIdClaim) && Guid.TryParse(tenantIdClaim, out var tenantId))
        {
            tenantService.SetTenant(tenantId, tenantSlugClaim ?? string.Empty);
        }
        // 2. Or get from route parameter for public endpoints
        else if (context.Request.RouteValues.TryGetValue("slug", out var slugValue) && slugValue is string slug)
        {
            var tenant = await dbContext.Tenants
                .AsNoTracking()
                .FirstOrDefaultAsync(t => t.Slug == slug);

            if (tenant != null)
            {
                tenantService.SetTenant(tenant.Id, tenant.Slug);
            }
        }

        await _next(context);
    }
}

public static class TenantMiddlewareExtensions
{
    public static IApplicationBuilder UseTenantMiddleware(this IApplicationBuilder builder)
    {
        return builder.UseMiddleware<TenantMiddleware>();
    }
}
