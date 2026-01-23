# API REST - Endpoints

Base URL: `https://api.saasfactory.com/api/v1`

---

## Autenticación

Todos los endpoints (excepto los marcados como públicos) requieren header:
```
Authorization: Bearer {access_token}
```

---

## 1. Auth (Público)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/{slug}/auth/login` | Login con email/password |
| POST | `/{slug}/auth/register/{token}` | Registro con token de invitación |
| POST | `/{slug}/auth/refresh-token` | Renovar access token |
| POST | `/{slug}/auth/forgot-password` | Solicitar reset de password |
| POST | `/{slug}/auth/reset-password` | Cambiar password con token |
| POST | `/{slug}/auth/oauth/google` | Login con Google |
| POST | `/{slug}/auth/oauth/microsoft` | Login con Microsoft |
| GET | `/{slug}/auth/validate-token/{token}` | Validar token de invitación/reset |

### POST /{slug}/auth/login

**Request:**
```json
{
  "email": "admin@veterinaria-luna.com",
  "password": "SecurePass123!"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2...",
    "expiresIn": 1800,
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "admin@veterinaria-luna.com",
      "firstName": "Juan",
      "lastName": "Pérez",
      "role": "Admin",
      "tenant": {
        "id": "tenant-uuid",
        "name": "Veterinaria Luna",
        "slug": "veterinaria-luna"
      }
    }
  }
}
```

**Response 401:**
```json
{
  "success": false,
  "message": "Credenciales inválidas",
  "errors": null
}
```

---

### POST /{slug}/auth/register/{token}

**Request:**
```json
{
  "firstName": "María",
  "lastName": "García",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2...",
    "user": { ... }
  },
  "message": "Cuenta activada exitosamente"
}
```

---

### POST /{slug}/auth/forgot-password

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Si el email existe, recibirás instrucciones para restablecer tu contraseña"
}
```

---

### POST /{slug}/auth/reset-password

**Request:**
```json
{
  "token": "reset-token-uuid",
  "password": "NewSecurePass123!",
  "confirmPassword": "NewSecurePass123!"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Contraseña actualizada exitosamente"
}
```

---

## 2. SuperAdmin - Tenants

| Método | Endpoint | Descripción | Rol |
|--------|----------|-------------|-----|
| GET | `/admin/tenants` | Listar tenants | SuperAdmin |
| GET | `/admin/tenants/{id}` | Obtener tenant | SuperAdmin |
| POST | `/admin/tenants` | Crear tenant | SuperAdmin |
| PUT | `/admin/tenants/{id}` | Actualizar tenant | SuperAdmin |
| PATCH | `/admin/tenants/{id}/status` | Activar/Desactivar | SuperAdmin |
| GET | `/admin/tenants/{id}/stats` | Estadísticas del tenant | SuperAdmin |

### GET /admin/tenants

**Query Params:**
```
?page=1
&pageSize=10
&search=veterinaria
&status=active|inactive|suspended
&sortBy=createdAt
&sortOrder=desc
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "tenant-uuid",
        "name": "Veterinaria Luna",
        "slug": "veterinaria-luna",
        "status": "active",
        "plan": {
          "id": "plan-uuid",
          "name": "Pro"
        },
        "adminEmail": "admin@veterinaria-luna.com",
        "usersCount": 5,
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pageNumber": 1,
    "pageSize": 10,
    "totalCount": 45,
    "totalPages": 5
  }
}
```

---

### POST /admin/tenants

**Request:**
```json
{
  "name": "Veterinaria Luna",
  "slug": "veterinaria-luna",
  "adminEmail": "admin@veterinaria-luna.com",
  "adminFirstName": "Juan",
  "adminLastName": "Pérez",
  "planId": "plan-uuid"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "id": "new-tenant-uuid",
    "name": "Veterinaria Luna",
    "slug": "veterinaria-luna",
    "status": "active",
    "adminInvitationSent": true
  },
  "message": "Tenant creado. Se envió invitación al administrador."
}
```

---

### PATCH /admin/tenants/{id}/status

**Request:**
```json
{
  "status": "suspended",
  "reason": "Pago pendiente"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Estado del tenant actualizado"
}
```

---

## 3. SuperAdmin - Planes y Suscripciones

| Método | Endpoint | Descripción | Rol |
|--------|----------|-------------|-----|
| GET | `/admin/plans` | Listar planes | SuperAdmin |
| POST | `/admin/plans` | Crear plan | SuperAdmin |
| PUT | `/admin/plans/{id}` | Actualizar plan | SuperAdmin |
| GET | `/admin/subscriptions` | Listar suscripciones | SuperAdmin |
| PUT | `/admin/subscriptions/{id}` | Actualizar suscripción | SuperAdmin |

### GET /admin/plans

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "plan-uuid-1",
      "name": "Básico",
      "description": "Para negocios pequeños",
      "price": 29.99,
      "currency": "USD",
      "billingPeriod": "monthly",
      "features": [
        "Hasta 100 clientes",
        "1 usuario admin",
        "Soporte por email"
      ],
      "maxUsers": 1,
      "maxClients": 100,
      "isActive": true
    },
    {
      "id": "plan-uuid-2",
      "name": "Pro",
      "price": 79.99,
      ...
    }
  ]
}
```

---

## 4. SuperAdmin - Dashboard

| Método | Endpoint | Descripción | Rol |
|--------|----------|-------------|-----|
| GET | `/admin/dashboard/stats` | Estadísticas globales | SuperAdmin |
| GET | `/admin/dashboard/revenue` | Ingresos | SuperAdmin |
| GET | `/admin/dashboard/growth` | Crecimiento | SuperAdmin |

### GET /admin/dashboard/stats

**Response 200:**
```json
{
  "success": true,
  "data": {
    "totalTenants": 45,
    "activeTenants": 42,
    "suspendedTenants": 3,
    "totalUsers": 230,
    "mrr": 3450.00,
    "currency": "USD",
    "pendingPayments": 5,
    "newTenantsThisMonth": 8
  }
}
```

---

## 5. Tenant - Users (Admin del Tenant)

| Método | Endpoint | Descripción | Rol |
|--------|----------|-------------|-----|
| GET | `/users` | Listar usuarios del tenant | Admin |
| GET | `/users/{id}` | Obtener usuario | Admin |
| POST | `/users/invite` | Invitar usuario | Admin |
| PUT | `/users/{id}` | Actualizar usuario | Admin |
| PATCH | `/users/{id}/status` | Activar/Desactivar | Admin |
| DELETE | `/users/{id}` | Eliminar usuario | Admin |

### GET /users

**Query Params:**
```
?page=1
&pageSize=10
&search=maria
&role=Admin|User
&status=active|inactive|pending
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "user-uuid",
        "email": "maria@example.com",
        "firstName": "María",
        "lastName": "García",
        "role": "User",
        "status": "active",
        "lastLoginAt": "2024-01-20T15:30:00Z",
        "createdAt": "2024-01-10T10:00:00Z"
      }
    ],
    "pageNumber": 1,
    "pageSize": 10,
    "totalCount": 12,
    "totalPages": 2
  }
}
```

---

### POST /users/invite

**Request:**
```json
{
  "email": "nuevo@example.com",
  "firstName": "Carlos",
  "lastName": "López",
  "role": "User"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "id": "new-user-uuid",
    "email": "nuevo@example.com",
    "status": "pending",
    "invitationSentAt": "2024-01-20T16:00:00Z"
  },
  "message": "Invitación enviada exitosamente"
}
```

---

## 6. Tenant - Settings

| Método | Endpoint | Descripción | Rol |
|--------|----------|-------------|-----|
| GET | `/settings` | Obtener config del tenant | Admin |
| PUT | `/settings` | Actualizar config | Admin |
| POST | `/settings/logo` | Subir logo | Admin |

### GET /settings

**Response 200:**
```json
{
  "success": true,
  "data": {
    "name": "Veterinaria Luna",
    "slug": "veterinaria-luna",
    "logo": "https://storage.saasfactory.com/tenants/vet-luna/logo.png",
    "primaryColor": "#3B82F6",
    "secondaryColor": "#10B981",
    "address": "Av. Corrientes 1234",
    "phone": "+54 11 1234-5678",
    "email": "info@veterinaria-luna.com",
    "timezone": "America/Argentina/Buenos_Aires"
  }
}
```

---

### PUT /settings

**Request:**
```json
{
  "name": "Veterinaria Luna",
  "primaryColor": "#3B82F6",
  "secondaryColor": "#10B981",
  "address": "Av. Corrientes 1234",
  "phone": "+54 11 1234-5678",
  "email": "info@veterinaria-luna.com",
  "timezone": "America/Argentina/Buenos_Aires"
}
```

---

## 7. Profile (Usuario Autenticado)

| Método | Endpoint | Descripción | Rol |
|--------|----------|-------------|-----|
| GET | `/profile` | Obtener perfil | Any |
| PUT | `/profile` | Actualizar perfil | Any |
| PUT | `/profile/password` | Cambiar contraseña | Any |
| POST | `/profile/avatar` | Subir avatar | Any |

### PUT /profile/password

**Request:**
```json
{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass123!",
  "confirmPassword": "NewPass123!"
}
```

---

## 8. Notifications

| Método | Endpoint | Descripción | Rol |
|--------|----------|-------------|-----|
| GET | `/notifications` | Listar notificaciones | Any |
| GET | `/notifications/unread-count` | Contador no leídas | Any |
| PATCH | `/notifications/{id}/read` | Marcar como leída | Any |
| PATCH | `/notifications/read-all` | Marcar todas leídas | Any |

### GET /notifications

**Query Params:**
```
?page=1
&pageSize=20
&unreadOnly=true
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "notif-uuid",
        "type": "user_invited",
        "title": "Nuevo usuario invitado",
        "message": "Se envió invitación a carlos@example.com",
        "isRead": false,
        "createdAt": "2024-01-20T16:00:00Z",
        "data": {
          "userId": "user-uuid"
        }
      }
    ],
    "pageNumber": 1,
    "pageSize": 20,
    "totalCount": 5,
    "totalPages": 1
  }
}
```

---

## 9. SuperAdmin - SMTP Settings

| Método | Endpoint | Descripción | Rol |
|--------|----------|-------------|-----|
| GET | `/admin/settings/smtp` | Obtener config SMTP | SuperAdmin |
| PUT | `/admin/settings/smtp` | Actualizar SMTP | SuperAdmin |
| POST | `/admin/settings/smtp/test` | Probar conexión | SuperAdmin |

### PUT /admin/settings/smtp

**Request:**
```json
{
  "host": "smtp.sendgrid.net",
  "port": 587,
  "username": "apikey",
  "password": "SG.xxxxx",
  "fromEmail": "noreply@saasfactory.com",
  "fromName": "SaaS Factory",
  "enableSsl": true
}
```

---

## 10. Health Check

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/health` | Estado del sistema |
| GET | `/health/ready` | Readiness check |
| GET | `/health/live` | Liveness check |

### GET /health

**Response 200:**
```json
{
  "status": "Healthy",
  "checks": {
    "database": "Healthy",
    "smtp": "Healthy"
  },
  "duration": "00:00:00.0234567"
}
```

---

## Códigos de Error

| Código | Descripción |
|--------|-------------|
| 400 | Bad Request - Datos inválidos |
| 401 | Unauthorized - Token inválido/expirado |
| 403 | Forbidden - Sin permisos |
| 404 | Not Found - Recurso no existe |
| 409 | Conflict - Recurso ya existe (ej: slug duplicado) |
| 422 | Unprocessable Entity - Validación fallida |
| 429 | Too Many Requests - Rate limit |
| 500 | Internal Server Error |

---

## Rate Limiting

- **Endpoints públicos (auth):** 10 requests/minuto por IP
- **Endpoints autenticados:** 100 requests/minuto por usuario
- **Upload de archivos:** 5 requests/minuto por usuario

Headers de respuesta:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705766400
```
