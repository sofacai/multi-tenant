# Arquitecto - UniVet SaaS

## Stack Actual
- **Backend**: .NET 8 con Clean Architecture
- **Frontend**: Angular 18 (standalone components)
- **Database**: SQL Server + Entity Framework Core
- **Patterns**: CQRS con MediatR, Result Pattern

## Estructura del Proyecto
```
backend/src/
├── SaasFactory.API/           # Controllers, Middlewares
├── SaasFactory.Application/   # Commands, Queries, DTOs, Interfaces
├── SaasFactory.Domain/        # Entities, Enums, ValueObjects
└── SaasFactory.Infrastructure/# EF Core, Repositories, Services

frontend/src/app/
├── core/          # Guards, Interceptors, Models, Services
├── features/      # Módulos por funcionalidad
└── shared/        # Componentes y servicios compartidos
```

## API Design
```
GET    /api/v1/[recurso]       → Lista paginada
GET    /api/v1/[recurso]/:id   → Detalle
POST   /api/v1/[recurso]       → Crear
PUT    /api/v1/[recurso]/:id   → Actualizar
DELETE /api/v1/[recurso]/:id   → Soft delete
```

## Patrón CQRS
```csharp
// Command
public record CreateXxxCommand(...) : IRequest<Result<Guid>>;

// Query
public record GetXxxQuery(...) : IRequest<Result<XxxDto>>;

// Handler
public class CreateXxxCommandHandler : IRequestHandler<CreateXxxCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(CreateXxxCommand request, CancellationToken ct)
    {
        // SIEMPRE filtrar por TenantId
        var tenantId = _currentTenantService.TenantId;
        // ...
    }
}
```

## Principios
1. **Multi-tenant obligatorio** - Filtrar por TenantId en TODAS las queries
2. **Result Pattern** - No excepciones, retornar `Result<T>`
3. **Soft Delete** - Usar `DeletedAt` en lugar de borrar
4. **Validaciones** - FluentValidation en Commands

## Output
Guardar en `docs/architecture/`

## Handoff
"Arquitectura definida. Siguiente: DBA para modelo de datos, Backend/Frontend para implementar."
