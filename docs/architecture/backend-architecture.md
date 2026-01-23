# Arquitectura Backend - .NET 8

## Stack Tecnológico

| Componente | Tecnología | Versión |
|------------|------------|---------|
| Framework | .NET | 8.0 LTS |
| API | ASP.NET Core Web API | 8.0 |
| ORM | Entity Framework Core | 8.0 |
| Base de Datos | SQL Server | 2022 / Azure SQL |
| Autenticación | JWT Bearer + OAuth | - |
| Documentación API | Swagger / OpenAPI | 3.0 |
| Validación | FluentValidation | 11.x |
| Mapping | AutoMapper | 12.x |
| Logging | Serilog | 3.x |
| Email | MailKit | 4.x |
| Testing | xUnit + Moq | - |

---

## Patrón: Clean Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        PRESENTATION                              │
│                   (API Controllers, DTOs)                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        APPLICATION                               │
│              (Use Cases, Services, Interfaces)                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                          DOMAIN                                  │
│                (Entities, Value Objects, Enums)                  │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │
┌─────────────────────────────────────────────────────────────────┐
│                       INFRASTRUCTURE                             │
│         (EF Core, Repositories, External Services)               │
└─────────────────────────────────────────────────────────────────┘
```

**Regla de dependencia:** Las capas internas NO conocen a las externas.

---

## Estructura de Proyectos

```
backend/
├── SaasFactory.sln
│
├── src/
│   ├── SaasFactory.Domain/                    # Capa de Dominio
│   │   ├── Entities/
│   │   │   ├── Tenant.cs
│   │   │   ├── User.cs
│   │   │   ├── Plan.cs
│   │   │   ├── Subscription.cs
│   │   │   ├── Notification.cs
│   │   │   └── AuditLog.cs
│   │   ├── Enums/
│   │   │   ├── UserRole.cs
│   │   │   ├── TenantStatus.cs
│   │   │   └── SubscriptionStatus.cs
│   │   ├── ValueObjects/
│   │   │   ├── Email.cs
│   │   │   └── Slug.cs
│   │   ├── Exceptions/
│   │   │   ├── DomainException.cs
│   │   │   └── BusinessRuleException.cs
│   │   └── Common/
│   │       ├── BaseEntity.cs
│   │       ├── ITenantEntity.cs              # Interface para entidades multi-tenant
│   │       └── IAuditableEntity.cs
│   │
│   ├── SaasFactory.Application/               # Capa de Aplicación
│   │   ├── Common/
│   │   │   ├── Interfaces/
│   │   │   │   ├── IApplicationDbContext.cs
│   │   │   │   ├── ICurrentTenantService.cs
│   │   │   │   ├── ICurrentUserService.cs
│   │   │   │   ├── IEmailService.cs
│   │   │   │   ├── ITokenService.cs
│   │   │   │   └── IDateTimeService.cs
│   │   │   ├── Behaviors/
│   │   │   │   ├── ValidationBehavior.cs
│   │   │   │   └── LoggingBehavior.cs
│   │   │   ├── Mappings/
│   │   │   │   └── MappingProfile.cs
│   │   │   └── Models/
│   │   │       ├── Result.cs
│   │   │       └── PaginatedList.cs
│   │   │
│   │   ├── Features/                          # Vertical Slices por Feature
│   │   │   ├── Tenants/
│   │   │   │   ├── Commands/
│   │   │   │   │   ├── CreateTenant/
│   │   │   │   │   │   ├── CreateTenantCommand.cs
│   │   │   │   │   │   ├── CreateTenantCommandHandler.cs
│   │   │   │   │   │   └── CreateTenantCommandValidator.cs
│   │   │   │   │   ├── UpdateTenant/
│   │   │   │   │   └── DeactivateTenant/
│   │   │   │   ├── Queries/
│   │   │   │   │   ├── GetTenants/
│   │   │   │   │   │   ├── GetTenantsQuery.cs
│   │   │   │   │   │   ├── GetTenantsQueryHandler.cs
│   │   │   │   │   │   └── TenantDto.cs
│   │   │   │   │   └── GetTenantBySlug/
│   │   │   │   └── Events/
│   │   │   │
│   │   │   ├── Auth/
│   │   │   │   ├── Commands/
│   │   │   │   │   ├── Login/
│   │   │   │   │   ├── Register/
│   │   │   │   │   ├── RefreshToken/
│   │   │   │   │   ├── ForgotPassword/
│   │   │   │   │   └── ResetPassword/
│   │   │   │   └── Queries/
│   │   │   │       └── GetCurrentUser/
│   │   │   │
│   │   │   ├── Users/
│   │   │   │   ├── Commands/
│   │   │   │   │   ├── InviteUser/
│   │   │   │   │   ├── ActivateUser/
│   │   │   │   │   ├── UpdateUser/
│   │   │   │   │   └── DeactivateUser/
│   │   │   │   └── Queries/
│   │   │   │       ├── GetUsers/
│   │   │   │       └── GetUserById/
│   │   │   │
│   │   │   ├── Subscriptions/
│   │   │   │   ├── Commands/
│   │   │   │   └── Queries/
│   │   │   │
│   │   │   └── Notifications/
│   │   │       ├── Commands/
│   │   │       └── Queries/
│   │   │
│   │   └── DependencyInjection.cs
│   │
│   ├── SaasFactory.Infrastructure/            # Capa de Infraestructura
│   │   ├── Persistence/
│   │   │   ├── ApplicationDbContext.cs
│   │   │   ├── Configurations/                # EF Core Fluent API
│   │   │   │   ├── TenantConfiguration.cs
│   │   │   │   ├── UserConfiguration.cs
│   │   │   │   └── ...
│   │   │   ├── Migrations/
│   │   │   ├── Interceptors/
│   │   │   │   ├── AuditableEntityInterceptor.cs
│   │   │   │   └── TenantInterceptor.cs
│   │   │   └── Seeds/
│   │   │       └── ApplicationDbContextSeed.cs
│   │   │
│   │   ├── Services/
│   │   │   ├── CurrentTenantService.cs
│   │   │   ├── CurrentUserService.cs
│   │   │   ├── TokenService.cs
│   │   │   ├── DateTimeService.cs
│   │   │   └── EmailService.cs
│   │   │
│   │   ├── Identity/
│   │   │   └── (si usamos ASP.NET Identity)
│   │   │
│   │   └── DependencyInjection.cs
│   │
│   └── SaasFactory.API/                       # Capa de Presentación
│       ├── Controllers/
│       │   ├── BaseApiController.cs
│       │   ├── TenantsController.cs
│       │   ├── AuthController.cs
│       │   ├── UsersController.cs
│       │   ├── SubscriptionsController.cs
│       │   └── NotificationsController.cs
│       │
│       ├── Middleware/
│       │   ├── TenantMiddleware.cs            # Resuelve tenant por slug/JWT
│       │   ├── ExceptionHandlingMiddleware.cs
│       │   └── RequestLoggingMiddleware.cs
│       │
│       ├── Filters/
│       │   └── ApiExceptionFilterAttribute.cs
│       │
│       ├── Extensions/
│       │   └── ServiceCollectionExtensions.cs
│       │
│       ├── appsettings.json
│       ├── appsettings.Development.json
│       └── Program.cs
│
└── tests/
    ├── SaasFactory.Domain.Tests/
    ├── SaasFactory.Application.Tests/
    ├── SaasFactory.Infrastructure.Tests/
    └── SaasFactory.API.Tests/
```

---

## Multi-Tenancy Implementation

### 1. Interface para entidades multi-tenant

```csharp
// Domain/Common/ITenantEntity.cs
public interface ITenantEntity
{
    Guid TenantId { get; set; }
}
```

### 2. Servicio de Tenant Actual

```csharp
// Application/Common/Interfaces/ICurrentTenantService.cs
public interface ICurrentTenantService
{
    Guid? TenantId { get; }
    string? TenantSlug { get; }
    void SetTenant(Guid tenantId, string slug);
}
```

### 3. Global Query Filter (EF Core)

```csharp
// Infrastructure/Persistence/ApplicationDbContext.cs
protected override void OnModelCreating(ModelBuilder builder)
{
    // Aplicar filtro global a TODAS las entidades que implementen ITenantEntity
    foreach (var entityType in builder.Model.GetEntityTypes())
    {
        if (typeof(ITenantEntity).IsAssignableFrom(entityType.ClrType))
        {
            var method = typeof(ApplicationDbContext)
                .GetMethod(nameof(ApplyTenantFilter), BindingFlags.NonPublic | BindingFlags.Static)!
                .MakeGenericMethod(entityType.ClrType);

            method.Invoke(null, new object[] { builder, this });
        }
    }
}

private static void ApplyTenantFilter<TEntity>(ModelBuilder builder, ApplicationDbContext context)
    where TEntity : class, ITenantEntity
{
    builder.Entity<TEntity>().HasQueryFilter(e => e.TenantId == context._currentTenant.TenantId);
}
```

### 4. Middleware de Tenant

```csharp
// API/Middleware/TenantMiddleware.cs
public class TenantMiddleware
{
    public async Task InvokeAsync(HttpContext context, ICurrentTenantService tenantService)
    {
        // 1. Intentar obtener del JWT (si está autenticado)
        var tenantClaim = context.User.FindFirst("tenant_id");
        if (tenantClaim != null)
        {
            tenantService.SetTenant(Guid.Parse(tenantClaim.Value), /* slug */);
        }
        // 2. O del slug en la URL para rutas públicas (/api/{slug}/auth/login)
        else if (context.Request.RouteValues.TryGetValue("slug", out var slug))
        {
            // Resolver tenant por slug
        }

        await _next(context);
    }
}
```

---

## Autenticación JWT

### Estructura del Token

```json
{
  "sub": "user-guid",
  "email": "user@email.com",
  "tenant_id": "tenant-guid",
  "tenant_slug": "veterinaria-luna",
  "role": "Admin",
  "exp": 1234567890,
  "iat": 1234567890
}
```

### Configuración

```csharp
// appsettings.json
{
  "JwtSettings": {
    "Secret": "super-secret-key-min-32-chars",
    "Issuer": "SaasFactory",
    "Audience": "SaasFactoryClients",
    "AccessTokenExpirationMinutes": 30,
    "RefreshTokenExpirationDays": 7
  }
}
```

---

## Estructura de Responses

### Response Exitoso

```json
{
  "success": true,
  "data": { ... },
  "message": null
}
```

### Response con Lista Paginada

```json
{
  "success": true,
  "data": {
    "items": [...],
    "pageNumber": 1,
    "pageSize": 10,
    "totalCount": 100,
    "totalPages": 10
  }
}
```

### Response de Error

```json
{
  "success": false,
  "data": null,
  "message": "Descripción del error",
  "errors": [
    { "field": "email", "message": "Email inválido" }
  ]
}
```

---

## Configuración SMTP

```csharp
// appsettings.json
{
  "SmtpSettings": {
    "Host": "smtp.sendgrid.net",
    "Port": 587,
    "Username": "apikey",
    "Password": "SG.xxx",
    "FromEmail": "noreply@saasfactory.com",
    "FromName": "SaaS Factory",
    "EnableSsl": true
  }
}
```

---

## Logging con Serilog

```csharp
// Program.cs
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .Enrich.FromLogContext()
    .Enrich.WithProperty("Application", "SaasFactory")
    .WriteTo.Console()
    .WriteTo.File("logs/log-.txt", rollingInterval: RollingInterval.Day)
    .CreateLogger();
```

---

## Health Checks

```csharp
// Program.cs
builder.Services.AddHealthChecks()
    .AddDbContextCheck<ApplicationDbContext>()
    .AddSmtpHealthCheck(/* smtp settings */);

// Endpoint: GET /health
```

---

## Paquetes NuGet Requeridos

```xml
<!-- SaasFactory.Domain -->
<PackageReference Include="MediatR.Contracts" Version="2.0.0" />

<!-- SaasFactory.Application -->
<PackageReference Include="MediatR" Version="12.2.0" />
<PackageReference Include="FluentValidation" Version="11.9.0" />
<PackageReference Include="FluentValidation.DependencyInjectionExtensions" Version="11.9.0" />
<PackageReference Include="AutoMapper" Version="12.0.1" />

<!-- SaasFactory.Infrastructure -->
<PackageReference Include="Microsoft.EntityFrameworkCore.SqlServer" Version="8.0.0" />
<PackageReference Include="Microsoft.EntityFrameworkCore.Tools" Version="8.0.0" />
<PackageReference Include="MailKit" Version="4.3.0" />
<PackageReference Include="Serilog.AspNetCore" Version="8.0.0" />

<!-- SaasFactory.API -->
<PackageReference Include="Swashbuckle.AspNetCore" Version="6.5.0" />
<PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="8.0.0" />
<PackageReference Include="AspNetCore.HealthChecks.UI" Version="8.0.0" />
```
