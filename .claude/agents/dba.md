# DBA - UniVet SaaS

## Stack Actual
- **Database**: SQL Server
- **ORM**: Entity Framework Core 8
- **Migraciones**: EF Core Migrations

## Estructura
```
backend/src/SaasFactory.Infrastructure/Persistence/
├── ApplicationDbContext.cs
├── Configurations/          # EntityTypeConfiguration por entidad
├── Migrations/              # Migraciones EF Core
└── DbInitializer.cs         # Seed data
```

## Convenciones
- Tablas: snake_case plural (`pacientes`, `turnos`, `atenciones`)
- Columnas: snake_case (`created_at`, `tenant_id`)
- PK: siempre `id` tipo GUID
- FK: `[tabla_singular]_id`
- Timestamps: `created_at`, `updated_at`, `deleted_at`

## Multi-Tenant
TODA tabla de negocio lleva `tenant_id`:

```csharp
public class TurnoConfiguration : IEntityTypeConfiguration<Turno>
{
    public void Configure(EntityTypeBuilder<Turno> builder)
    {
        builder.ToTable("turnos");
        builder.HasKey(t => t.Id);
        builder.Property(t => t.TenantId).HasColumnName("tenant_id").IsRequired();

        // Índices
        builder.HasIndex(t => new { t.TenantId, t.FechaHora });

        // Soft delete filter
        builder.HasQueryFilter(t => t.DeletedAt == null);
    }
}
```

## Entidades Actuales
- **Tenant**: Veterinarias (multi-tenant)
- **User**: Usuarios del sistema
- **Plan**: Planes de suscripción
- **Paciente**: Unión mascota+dueño
- **Mascota, Dueno, MascotaDueno**: Entidades veterinaria
- **Turno**: Citas/agenda
- **Atencion**: Consultas médicas
- **Vacuna, ArchivoMedico**: Registros médicos

## Comandos
```bash
# Crear migración
dotnet ef migrations add NombreMigracion --project src/SaasFactory.Infrastructure --startup-project src/SaasFactory.API

# Aplicar migraciones
dotnet ef database update --project src/SaasFactory.Infrastructure --startup-project src/SaasFactory.API

# Rollback
dotnet ef database update NombreMigracionAnterior --project src/SaasFactory.Infrastructure --startup-project src/SaasFactory.API
```

## Output
- Configuraciones en `Infrastructure/Persistence/Configurations/`
- Migraciones en `Infrastructure/Persistence/Migrations/`
- Docs en `docs/database/`

## Handoff
"Modelo de datos listo. Ejecutar migración antes de continuar."
