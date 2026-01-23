# Modelo de Datos - SaaS Multi-Tenant

## Diagrama Entidad-Relación

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            TABLAS GLOBALES                                   │
│                         (sin tenant_id)                                      │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│      plans       │       │     tenants      │       │  system_settings │
├──────────────────┤       ├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │       │ id (PK)          │
│ name             │◄──────│ plan_id (FK)     │       │ key              │
│ description      │       │ name             │       │ value            │
│ price            │       │ slug (unique)    │       │ created_at       │
│ currency         │       │ status           │       │ updated_at       │
│ billing_period   │       │ logo_url         │       └──────────────────┘
│ max_users        │       │ primary_color    │
│ max_clients      │       │ secondary_color  │       ┌──────────────────┐
│ features (JSON)  │       │ address          │       │   smtp_settings  │
│ is_active        │       │ phone            │       ├──────────────────┤
│ created_at       │       │ email            │       │ id (PK)          │
│ updated_at       │       │ timezone         │       │ host             │
└──────────────────┘       │ created_at       │       │ port             │
                           │ updated_at       │       │ username         │
                           └────────┬─────────┘       │ password_hash    │
                                    │                 │ from_email       │
                                    │                 │ from_name        │
                                    │                 │ enable_ssl       │
                                    ▼                 │ updated_at       │
┌─────────────────────────────────────────────────────────────────────────────┐
│                          TABLAS POR TENANT                                   │
│                        (con tenant_id)                                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│      users       │       │   invitations    │       │  refresh_tokens  │
├──────────────────┤       ├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │       │ id (PK)          │
│ tenant_id (FK)   │◄──┐   │ tenant_id (FK)   │       │ user_id (FK)     │
│ email            │   │   │ email            │       │ token            │
│ password_hash    │   │   │ first_name       │       │ expires_at       │
│ first_name       │   │   │ last_name        │       │ created_at       │
│ last_name        │   │   │ role             │       │ revoked_at       │
│ avatar_url       │   │   │ token            │       └──────────────────┘
│ role             │   │   │ expires_at       │
│ status           │   │   │ invited_by (FK)  │───────┘
│ email_verified   │   │   │ created_at       │
│ last_login_at    │   └───│ accepted_at      │
│ created_at       │       └──────────────────┘
│ updated_at       │
└────────┬─────────┘
         │
         │         ┌──────────────────┐       ┌──────────────────┐
         │         │  notifications   │       │   audit_logs     │
         │         ├──────────────────┤       ├──────────────────┤
         │         │ id (PK)          │       │ id (PK)          │
         └────────►│ tenant_id (FK)   │       │ tenant_id (FK)   │
                   │ user_id (FK)     │       │ user_id (FK)     │
                   │ type             │       │ action           │
                   │ title            │       │ entity_type      │
                   │ message          │       │ entity_id        │
                   │ data (JSON)      │       │ old_values (JSON)│
                   │ is_read          │       │ new_values (JSON)│
                   │ read_at          │       │ ip_address       │
                   │ created_at       │       │ user_agent       │
                   └──────────────────┘       │ created_at       │
                                              └──────────────────┘

┌──────────────────┐
│  subscriptions   │
├──────────────────┤
│ id (PK)          │
│ tenant_id (FK)   │  (1:1 con tenant)
│ plan_id (FK)     │
│ status           │
│ current_period_start │
│ current_period_end   │
│ canceled_at      │
│ created_at       │
│ updated_at       │
└──────────────────┘
```

---

## Convenciones

| Aspecto | Convención | Ejemplo |
|---------|------------|---------|
| Tablas | snake_case plural | `users`, `tenants` |
| Columnas | snake_case | `created_at`, `tenant_id` |
| Primary Key | `id` UUID | `id` |
| Foreign Key | `{tabla_singular}_id` | `tenant_id`, `user_id` |
| Timestamps | `created_at`, `updated_at` | - |
| Soft Delete | `deleted_at` (nullable) | - |
| JSON columns | Sufijo descriptivo | `features`, `data` |

---

## Tablas Detalladas

### 1. plans (Planes de Suscripción)

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| name | NVARCHAR(100) | NO | Nombre del plan |
| description | NVARCHAR(500) | YES | Descripción |
| price | DECIMAL(10,2) | NO | Precio |
| currency | NVARCHAR(3) | NO | USD, ARS, etc |
| billing_period | NVARCHAR(20) | NO | monthly, yearly |
| max_users | INT | NO | Límite de usuarios |
| max_clients | INT | YES | Límite de clientes (null = ilimitado) |
| features | NVARCHAR(MAX) | YES | JSON con features |
| is_active | BIT | NO | Activo/Inactivo |
| sort_order | INT | NO | Orden de visualización |
| created_at | DATETIME2 | NO | Fecha creación |
| updated_at | DATETIME2 | NO | Última actualización |

---

### 2. tenants (Negocios/Inquilinos)

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| plan_id | UNIQUEIDENTIFIER | NO | FK → plans |
| name | NVARCHAR(200) | NO | Nombre del negocio |
| slug | NVARCHAR(100) | NO | URL amigable (unique) |
| status | NVARCHAR(20) | NO | active, inactive, suspended |
| logo_url | NVARCHAR(500) | YES | URL del logo |
| primary_color | NVARCHAR(7) | YES | Color primario (#HEX) |
| secondary_color | NVARCHAR(7) | YES | Color secundario |
| address | NVARCHAR(300) | YES | Dirección |
| phone | NVARCHAR(50) | YES | Teléfono |
| email | NVARCHAR(255) | YES | Email de contacto |
| timezone | NVARCHAR(50) | NO | Zona horaria (default: UTC) |
| created_at | DATETIME2 | NO | Fecha creación |
| updated_at | DATETIME2 | NO | Última actualización |

**Índices:**
- `IX_tenants_slug` (UNIQUE)
- `IX_tenants_status`

---

### 3. users (Usuarios)

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| tenant_id | UNIQUEIDENTIFIER | YES | FK → tenants (null = SuperAdmin) |
| email | NVARCHAR(255) | NO | Email (unique por tenant) |
| password_hash | NVARCHAR(500) | YES | Hash de contraseña (null si OAuth) |
| first_name | NVARCHAR(100) | NO | Nombre |
| last_name | NVARCHAR(100) | NO | Apellido |
| avatar_url | NVARCHAR(500) | YES | URL del avatar |
| role | NVARCHAR(20) | NO | SuperAdmin, Admin, User |
| status | NVARCHAR(20) | NO | active, inactive, pending |
| email_verified | BIT | NO | Email verificado |
| oauth_provider | NVARCHAR(20) | YES | google, microsoft |
| oauth_id | NVARCHAR(255) | YES | ID del proveedor OAuth |
| last_login_at | DATETIME2 | YES | Último login |
| created_at | DATETIME2 | NO | Fecha creación |
| updated_at | DATETIME2 | NO | Última actualización |

**Índices:**
- `IX_users_tenant_email` (tenant_id, email) UNIQUE
- `IX_users_tenant_id`
- `IX_users_status`
- `IX_users_oauth` (oauth_provider, oauth_id)

**Nota:** `tenant_id = NULL` indica que es un SuperAdmin (acceso global).

---

### 4. refresh_tokens

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| user_id | UNIQUEIDENTIFIER | NO | FK → users |
| token | NVARCHAR(500) | NO | Token hasheado |
| expires_at | DATETIME2 | NO | Fecha expiración |
| created_at | DATETIME2 | NO | Fecha creación |
| revoked_at | DATETIME2 | YES | Fecha revocación |
| replaced_by_token | NVARCHAR(500) | YES | Token que lo reemplazó |

**Índices:**
- `IX_refresh_tokens_user_id`
- `IX_refresh_tokens_token`

---

### 5. invitations (Invitaciones)

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| tenant_id | UNIQUEIDENTIFIER | NO | FK → tenants |
| email | NVARCHAR(255) | NO | Email invitado |
| first_name | NVARCHAR(100) | YES | Nombre sugerido |
| last_name | NVARCHAR(100) | YES | Apellido sugerido |
| role | NVARCHAR(20) | NO | Rol asignado |
| token | NVARCHAR(100) | NO | Token único |
| expires_at | DATETIME2 | NO | Fecha expiración |
| invited_by_id | UNIQUEIDENTIFIER | NO | FK → users |
| created_at | DATETIME2 | NO | Fecha creación |
| accepted_at | DATETIME2 | YES | Fecha aceptación |

**Índices:**
- `IX_invitations_token` (UNIQUE)
- `IX_invitations_tenant_email` (tenant_id, email)

---

### 6. subscriptions (Suscripciones)

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| tenant_id | UNIQUEIDENTIFIER | NO | FK → tenants (UNIQUE) |
| plan_id | UNIQUEIDENTIFIER | NO | FK → plans |
| status | NVARCHAR(20) | NO | active, past_due, canceled, trialing |
| current_period_start | DATETIME2 | NO | Inicio período actual |
| current_period_end | DATETIME2 | NO | Fin período actual |
| canceled_at | DATETIME2 | YES | Fecha cancelación |
| cancel_reason | NVARCHAR(500) | YES | Motivo cancelación |
| created_at | DATETIME2 | NO | Fecha creación |
| updated_at | DATETIME2 | NO | Última actualización |

**Índices:**
- `IX_subscriptions_tenant_id` (UNIQUE)
- `IX_subscriptions_status`

---

### 7. notifications

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| tenant_id | UNIQUEIDENTIFIER | YES | FK → tenants (null = global) |
| user_id | UNIQUEIDENTIFIER | NO | FK → users |
| type | NVARCHAR(50) | NO | Tipo de notificación |
| title | NVARCHAR(200) | NO | Título |
| message | NVARCHAR(1000) | NO | Mensaje |
| data | NVARCHAR(MAX) | YES | JSON con datos extra |
| is_read | BIT | NO | Leída |
| read_at | DATETIME2 | YES | Fecha lectura |
| created_at | DATETIME2 | NO | Fecha creación |

**Índices:**
- `IX_notifications_user_id`
- `IX_notifications_tenant_user_read` (tenant_id, user_id, is_read)

---

### 8. audit_logs

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| tenant_id | UNIQUEIDENTIFIER | YES | FK → tenants |
| user_id | UNIQUEIDENTIFIER | YES | FK → users |
| action | NVARCHAR(50) | NO | create, update, delete, login, etc |
| entity_type | NVARCHAR(100) | NO | Tipo de entidad afectada |
| entity_id | NVARCHAR(100) | YES | ID de la entidad |
| old_values | NVARCHAR(MAX) | YES | JSON valores anteriores |
| new_values | NVARCHAR(MAX) | YES | JSON valores nuevos |
| ip_address | NVARCHAR(50) | YES | IP del usuario |
| user_agent | NVARCHAR(500) | YES | User agent |
| created_at | DATETIME2 | NO | Fecha |

**Índices:**
- `IX_audit_logs_tenant_id`
- `IX_audit_logs_created_at`
- `IX_audit_logs_entity` (entity_type, entity_id)

---

### 9. system_settings (Configuración Global)

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| key | NVARCHAR(100) | NO | Clave (unique) |
| value | NVARCHAR(MAX) | YES | Valor |
| description | NVARCHAR(500) | YES | Descripción |
| created_at | DATETIME2 | NO | Fecha creación |
| updated_at | DATETIME2 | NO | Última actualización |

---

### 10. smtp_settings (Configuración SMTP)

| Columna | Tipo | Nullable | Descripción |
|---------|------|----------|-------------|
| id | UNIQUEIDENTIFIER | NO | PK |
| host | NVARCHAR(255) | NO | Servidor SMTP |
| port | INT | NO | Puerto |
| username | NVARCHAR(255) | YES | Usuario |
| password_encrypted | NVARCHAR(500) | YES | Contraseña encriptada |
| from_email | NVARCHAR(255) | NO | Email remitente |
| from_name | NVARCHAR(100) | NO | Nombre remitente |
| enable_ssl | BIT | NO | Usar SSL |
| is_configured | BIT | NO | Configurado correctamente |
| updated_at | DATETIME2 | NO | Última actualización |

---

## Enums

### UserRole
```csharp
public enum UserRole
{
    SuperAdmin,  // Acceso global, gestiona tenants
    Admin,       // Admin de un tenant
    User         // Usuario regular de un tenant
}
```

### UserStatus
```csharp
public enum UserStatus
{
    Pending,     // Invitado, no activó cuenta
    Active,      // Activo
    Inactive     // Desactivado
}
```

### TenantStatus
```csharp
public enum TenantStatus
{
    Active,      // Activo
    Inactive,    // Inactivo por admin
    Suspended    // Suspendido por falta de pago
}
```

### SubscriptionStatus
```csharp
public enum SubscriptionStatus
{
    Trialing,    // En período de prueba
    Active,      // Activa
    PastDue,     // Pago vencido
    Canceled     // Cancelada
}
```

---

## Reglas de Negocio

1. **Multi-Tenancy**: Todas las tablas con `tenant_id` filtran automáticamente por tenant actual.

2. **SuperAdmin**: Usuario con `tenant_id = NULL` y `role = SuperAdmin`.

3. **Email único por tenant**: El par (tenant_id, email) debe ser único.

4. **Cascade Delete**:
   - Tenant eliminado → elimina usuarios, invitaciones, suscripciones del tenant
   - Usuario eliminado → elimina refresh_tokens, notificaciones

5. **Soft Delete**: Considerar implementar para tenants y usuarios (agregar `deleted_at`).

---

## Migración Inicial

```sql
-- Script generado por EF Core Migrations
-- Ver: backend/src/SaasFactory.Infrastructure/Persistence/Migrations/
```
