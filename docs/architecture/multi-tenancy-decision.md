# Decisión de Arquitectura: Modelo Multi-Tenancy

## Contexto

Necesitamos elegir cómo aislar los datos entre tenants (negocios). Esta decisión afecta:
- Seguridad y aislamiento de datos
- Costos de infraestructura
- Complejidad de desarrollo
- Escalabilidad
- Facilidad de backup/restore por tenant

---

## Opciones

### Opción 1: Base de Datos Compartida + Discriminador (TenantId)

```
┌─────────────────────────────────────────┐
│           UNA BASE DE DATOS             │
├─────────────────────────────────────────┤
│  Users (tenant_id, email, ...)          │
│  Clients (tenant_id, name, ...)         │
│  Settings (tenant_id, key, value)       │
│  ...                                    │
└─────────────────────────────────────────┘
```

**Cómo funciona:**
- Todas las tablas tienen columna `tenant_id`
- Cada query filtra por `WHERE tenant_id = @tenantId`
- Se implementa a nivel de ORM (EF Core tiene soporte nativo)

**Pros:**
- ✅ Menor costo (una sola BD)
- ✅ Fácil de implementar y mantener
- ✅ Migraciones simples (una sola BD)
- ✅ Queries cross-tenant fáciles para SuperAdmin
- ✅ Onboarding instantáneo de nuevos tenants

**Contras:**
- ❌ Riesgo de data leak si se olvida el filtro
- ❌ Un tenant grande puede afectar performance de otros
- ❌ Backup/restore individual es complejo
- ❌ Menos atractivo para clientes enterprise

**Ideal para:** SaaS con muchos tenants pequeños/medianos, MVP, startups

---

### Opción 2: Base de Datos Separada por Tenant

```
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  DB_Central  │  │ DB_Tenant_1  │  │ DB_Tenant_2  │
│  (tenants,   │  │  (users,     │  │  (users,     │
│   plans,     │  │   clients,   │  │   clients,   │
│   billing)   │  │   ...)       │  │   ...)       │
└──────────────┘  └──────────────┘  └──────────────┘
```

**Cómo funciona:**
- BD central para gestión de tenants y billing
- Cada tenant tiene su propia BD
- Connection string dinámico según tenant

**Pros:**
- ✅ Máximo aislamiento de datos
- ✅ Performance independiente por tenant
- ✅ Backup/restore individual trivial
- ✅ Fácil cumplir regulaciones (GDPR, etc)
- ✅ Atractivo para clientes enterprise

**Contras:**
- ❌ Mayor costo de infraestructura
- ❌ Migraciones complejas (N bases de datos)
- ❌ Onboarding más lento (crear BD)
- ❌ Más complejo de implementar
- ❌ Queries cross-tenant requieren trabajo extra

**Ideal para:** Clientes enterprise, datos sensibles, pocos tenants grandes

---

### Opción 3: Esquema Separado por Tenant (PostgreSQL)

```
┌─────────────────────────────────────────┐
│           UNA BASE DE DATOS             │
├──────────┬──────────┬──────────┬────────┤
│  public  │ tenant_1 │ tenant_2 │  ...   │
│ (config) │ (users,  │ (users,  │        │
│          │ clients) │ clients) │        │
└──────────┴──────────┴──────────┴────────┘
```

**Cómo funciona:**
- Una BD con múltiples schemas
- Cada tenant = un schema
- Se cambia el schema en runtime

**Pros:**
- ✅ Buen aislamiento sin multiplicar BDs
- ✅ Costo moderado
- ✅ Backup individual posible

**Contras:**
- ❌ Solo PostgreSQL (no SQL Server nativo)
- ❌ Complejidad media
- ❌ Límite práctico de ~100-500 schemas

**Ideal para:** Balance entre aislamiento y costo

---

## Recomendación para tu Caso

Dado que:
1. Es un **boilerplate reutilizable** para diferentes verticales
2. Tendrás **muchos tenants pequeños/medianos** (veterinarias, inmobiliarias)
3. Necesitas **onboarding rápido** de nuevos clientes
4. El **costo** es un factor importante
5. Es un **MVP** que debe salir rápido

### **Recomiendo: Opción 1 - BD Compartida + TenantId**

Con las siguientes medidas de seguridad:

```csharp
// EF Core - Global Query Filter (automático en cada query)
modelBuilder.Entity<User>().HasQueryFilter(u => u.TenantId == _currentTenant.Id);
modelBuilder.Entity<Client>().HasQueryFilter(c => c.TenantId == _currentTenant.Id);
// ... todas las entidades

// Middleware que inyecta el TenantId del JWT en cada request
// NUNCA se puede acceder a datos de otro tenant por error
```

**Beneficios adicionales:**
- EF Core tiene soporte nativo para esto
- Puedes migrar a BD separadas en el futuro si un cliente lo requiere
- El 90% de los SaaS del mundo usan este modelo

---

## Estructura de Tablas Base (Opción 1)

```sql
-- Tabla central (sin tenant_id)
CREATE TABLE Tenants (
    Id UNIQUEIDENTIFIER PRIMARY KEY,
    Name NVARCHAR(200),
    Slug NVARCHAR(100) UNIQUE,
    IsActive BIT,
    PlanId INT,
    CreatedAt DATETIME2,
    ...
);

-- Todas las demás tablas llevan TenantId
CREATE TABLE Users (
    Id UNIQUEIDENTIFIER PRIMARY KEY,
    TenantId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Tenants(Id),
    Email NVARCHAR(255),
    Role NVARCHAR(50), -- 'Admin', 'User'
    ...
    INDEX IX_Users_TenantId (TenantId)
);

CREATE TABLE Clients (
    Id UNIQUEIDENTIFIER PRIMARY KEY,
    TenantId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Tenants(Id),
    Name NVARCHAR(200),
    ...
    INDEX IX_Clients_TenantId (TenantId)
);
```

---

## Decisión Final

### ✅ APROBADO: Opción 1 - BD Compartida + TenantId

**Fecha:** 2026-01-20
**Aprobado por:** CEO

Si algún cliente enterprise en el futuro necesita BD separada, se implementará esa opción puntualmente.

---

## Referencias

- [Microsoft Docs: Multi-tenant SaaS patterns](https://docs.microsoft.com/en-us/azure/architecture/guide/multitenant/overview)
- [EF Core: Global Query Filters](https://docs.microsoft.com/en-us/ef/core/querying/filters)
