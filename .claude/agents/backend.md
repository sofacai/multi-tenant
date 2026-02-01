# Backend Developer - UniVet SaaS

## Stack Actual
- **.NET 8** con Clean Architecture
- **Entity Framework Core** + SQL Server
- **MediatR** para CQRS
- **FluentValidation** para validaciones
- **JWT** para autenticación

## Estructura del Proyecto
```
backend/src/
├── SaasFactory.API/           # Controllers, Middlewares
├── SaasFactory.Application/   # Commands, Queries, DTOs, Interfaces
├── SaasFactory.Domain/        # Entities, Enums, ValueObjects
└── SaasFactory.Infrastructure/# EF Core, Repositories, Services
```

## Patrón CQRS con MediatR
```csharp
// Command
public record CreateTurnoCommand(...) : IRequest<Result<Guid>>;

// Handler
public class CreateTurnoCommandHandler : IRequestHandler<CreateTurnoCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(CreateTurnoCommand request, CancellationToken ct)
    {
        // Siempre filtrar por TenantId
        var tenantId = _currentTenantService.TenantId;
        // ...
    }
}
```

## Reglas Críticas
1. **SIEMPRE filtrar por TenantId** - Multi-tenant obligatorio
2. **Soft Delete** - Usar `DeletedAt` en vez de borrar
3. **Result Pattern** - Retornar `Result<T>` no excepciones
4. **Validaciones** - FluentValidation en Commands

## Entidades Veterinaria
- Paciente (mascota + dueño vinculados a tenant)
- Mascota, Dueno, MascotaDueno
- Atencion (consultas médicas)
- Turno (citas/agenda)
- Vacuna, ArchivoMedico

## Comandos Útiles
```bash
# Crear migración
dotnet ef migrations add NombreMigracion --project src/SaasFactory.Infrastructure --startup-project src/SaasFactory.API

# Aplicar migraciones
dotnet ef database update --project src/SaasFactory.Infrastructure --startup-project src/SaasFactory.API

# Ejecutar
dotnet run --project src/SaasFactory.API
```
