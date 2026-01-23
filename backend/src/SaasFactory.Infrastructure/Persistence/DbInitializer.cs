using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using SaasFactory.Domain.Entities;
using SaasFactory.Domain.Enums;

namespace SaasFactory.Infrastructure.Persistence;

public static class DbInitializer
{
    public static async Task InitializeAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<ApplicationDbContext>>();

        try
        {
            // Apply pending migrations
            await context.Database.MigrateAsync();

            // Seed data
            await SeedPlansAsync(context, logger);
            await SeedSuperAdminAsync(context, logger);
            await SeedDemoTenantAsync(context, logger);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error initializing database");
            throw;
        }
    }

    private static async Task SeedPlansAsync(ApplicationDbContext context, ILogger logger)
    {
        if (await context.Plans.AnyAsync())
        {
            logger.LogInformation("Plans already seeded");
            return;
        }

        var plans = new List<Plan>
        {
            new()
            {
                Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                Name = "Básico",
                Description = "Para negocios pequeños",
                Price = 29.99m,
                Currency = "USD",
                BillingPeriod = "monthly",
                MaxUsers = 3,
                MaxClients = 100,
                Features = "[\"Hasta 100 clientes\", \"3 usuarios\", \"Soporte por email\"]",
                IsActive = true,
                SortOrder = 1,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new()
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                Name = "Pro",
                Description = "Para negocios en crecimiento",
                Price = 79.99m,
                Currency = "USD",
                BillingPeriod = "monthly",
                MaxUsers = 10,
                MaxClients = 500,
                Features = "[\"Hasta 500 clientes\", \"10 usuarios\", \"Soporte prioritario\", \"Reportes avanzados\"]",
                IsActive = true,
                SortOrder = 2,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new()
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
                Name = "Enterprise",
                Description = "Para grandes empresas",
                Price = 199.99m,
                Currency = "USD",
                BillingPeriod = "monthly",
                MaxUsers = 0, // Unlimited
                MaxClients = null, // Unlimited
                Features = "[\"Clientes ilimitados\", \"Usuarios ilimitados\", \"Soporte 24/7\", \"API access\", \"Custom integrations\"]",
                IsActive = true,
                SortOrder = 3,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        context.Plans.AddRange(plans);
        await context.SaveChangesAsync();
        logger.LogInformation("Seeded {Count} plans", plans.Count);
    }

    private static async Task SeedSuperAdminAsync(ApplicationDbContext context, ILogger logger)
    {
        // Check if super admin exists
        if (await context.Users.AnyAsync(u => u.Role == UserRole.SuperAdmin))
        {
            logger.LogInformation("SuperAdmin already exists");
            return;
        }

        // Password: SuperAdmin123!
        var passwordHash = BCrypt.Net.BCrypt.HashPassword("SuperAdmin123!");

        var superAdmin = new User
        {
            Id = Guid.Parse("00000000-0000-0000-0000-000000000001"),
            TenantId = null, // SuperAdmin has no tenant
            Email = "superadmin@saasfactory.com",
            PasswordHash = passwordHash,
            FirstName = "Super",
            LastName = "Admin",
            Role = UserRole.SuperAdmin,
            Status = UserStatus.Active,
            EmailVerified = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        context.Users.Add(superAdmin);
        await context.SaveChangesAsync();
        logger.LogInformation("Seeded SuperAdmin user");
        logger.LogInformation("SuperAdmin credentials: superadmin@saasfactory.com / SuperAdmin123!");
    }

    private static async Task SeedDemoTenantAsync(ApplicationDbContext context, ILogger logger)
    {
        // Check if demo tenant exists
        var demoSlug = "demo";
        if (await context.Tenants.AnyAsync(t => t.Slug == demoSlug))
        {
            logger.LogInformation("Demo tenant already exists");
            return;
        }

        var planId = Guid.Parse("22222222-2222-2222-2222-222222222222"); // Pro plan

        // Create demo tenant
        var tenant = new Tenant
        {
            Id = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
            PlanId = planId,
            Name = "Demo Company",
            Slug = demoSlug,
            Status = TenantStatus.Active,
            PrimaryColor = "#3B82F6",
            SecondaryColor = "#10B981",
            Email = "info@demo.com",
            Phone = "+1 555-0100",
            Timezone = "America/Argentina/Buenos_Aires",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        context.Tenants.Add(tenant);

        // Create admin user for demo tenant
        // Password: Admin123!
        var passwordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!");

        var adminUser = new User
        {
            Id = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
            TenantId = tenant.Id,
            Email = "admin@demo.com",
            PasswordHash = passwordHash,
            FirstName = "Admin",
            LastName = "Demo",
            Role = UserRole.Admin,
            Status = UserStatus.Active,
            EmailVerified = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        context.Users.Add(adminUser);

        // Create subscription
        var subscription = new Subscription
        {
            Id = Guid.NewGuid(),
            TenantId = tenant.Id,
            PlanId = planId,
            Status = SubscriptionStatus.Active,
            CurrentPeriodStart = DateTime.UtcNow,
            CurrentPeriodEnd = DateTime.UtcNow.AddMonths(1),
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        context.Subscriptions.Add(subscription);

        await context.SaveChangesAsync();
        logger.LogInformation("Seeded demo tenant with admin user");
        logger.LogInformation("Demo credentials: admin@demo.com / Admin123!");
    }
}
