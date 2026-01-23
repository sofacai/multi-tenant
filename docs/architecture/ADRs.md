# Architecture Decision Records (ADRs)

Registro de decisiones técnicas importantes del proyecto.

---

## ADR-001: Modelo de Multi-Tenancy

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado
**Decisor:** CEO

### Contexto
Necesitamos definir cómo aislar los datos entre tenants en nuestro SaaS multi-tenant.

### Opciones Consideradas
1. Base de datos compartida con discriminador (TenantId)
2. Base de datos separada por tenant
3. Esquema separado por tenant (PostgreSQL)

### Decisión
**Opción 1: Base de datos compartida con TenantId**

### Justificación
- Menor costo de infraestructura
- EF Core tiene soporte nativo con Global Query Filters
- Onboarding instantáneo de nuevos tenants
- El 90% de los SaaS exitosos usan este modelo
- Permite migrar a BD separadas en el futuro si es necesario

### Consecuencias
- (+) Desarrollo más simple
- (+) Migraciones simples (una BD)
- (+) Queries cross-tenant fáciles para SuperAdmin
- (-) Requiere disciplina para asegurar filtros en todas las queries
- (-) Un tenant con mucha carga puede afectar a otros

### Mitigación de Riesgos
- Global Query Filters automáticos en EF Core
- Code reviews enfocados en seguridad multi-tenant
- Tests automatizados para verificar aislamiento

---

## ADR-002: Arquitectura Backend

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Contexto
Definir la arquitectura y patrones del backend .NET.

### Decisión
**Clean Architecture + CQRS (sin MediatR complejo)**

### Estructura
```
Domain → Application → Infrastructure → API
```

### Justificación
- Separación clara de responsabilidades
- Testeable y mantenible
- Independiente de frameworks
- Vertical slices por feature facilita el desarrollo paralelo

### Consecuencias
- (+) Código organizado y predecible
- (+) Fácil de testear
- (+) Features independientes
- (-) Más archivos y carpetas inicialmente
- (-) Curva de aprendizaje para desarrolladores nuevos

---

## ADR-003: Framework Frontend

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado
**Decisor:** CEO

### Contexto
Elegir framework para el frontend.

### Opciones Consideradas
1. Angular 19
2. React + Next.js
3. Blazor

### Decisión
**Angular 19 con Standalone Components**

### Justificación
- Preferencia del CEO
- Framework completo (routing, forms, http, etc.)
- Angular Material para UI consistente
- Signals para estado reactivo simple
- TypeScript nativo

### Consecuencias
- (+) Todo incluido, menos decisiones
- (+) Buena documentación
- (+) Tipado estricto
- (-) Bundle size inicial mayor
- (-) Curva de aprendizaje

---

## ADR-004: Librería UI

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Contexto
Elegir librería de componentes UI para Angular.

### Opciones Consideradas
1. Angular Material
2. PrimeNG
3. Tailwind + componentes custom

### Decisión
**Angular Material + SCSS custom**

### Justificación
- Mantenido por el equipo de Angular
- Componentes accesibles (a11y)
- Theming potente con CSS variables
- Integración nativa con Angular

### Consecuencias
- (+) Consistencia con Angular
- (+) Actualizaciones sincronizadas
- (+) Buen soporte de accesibilidad
- (-) Estilos específicos de Material Design
- (-) Personalización requiere override de estilos

### Personalización
Crearemos un layer de componentes `shared/` que wrappea Material con nuestros estilos.

---

## ADR-005: Autenticación

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Contexto
Definir estrategia de autenticación.

### Decisión
**JWT (Access + Refresh Token) + OAuth2 (Google, Microsoft)**

### Especificaciones
- Access Token: 30 minutos de vida
- Refresh Token: 7 días de vida
- Almacenamiento: HttpOnly cookies o localStorage (configurable)
- Claims: user_id, tenant_id, tenant_slug, role

### Justificación
- JWT es stateless, escala bien
- Refresh token permite sesiones largas de forma segura
- OAuth reduce fricción en registro/login

### Consecuencias
- (+) Stateless, no requiere sesiones en servidor
- (+) Fácil de escalar horizontalmente
- (+) Claims incluyen contexto del tenant
- (-) No se puede invalidar un token inmediatamente (sin blacklist)
- (-) Complejidad de manejo de refresh token

### Mitigación
- Implementar blacklist de tokens en Redis/Cache para logout
- Access token de vida corta minimiza ventana de exposición

---

## ADR-006: Base de Datos

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Contexto
Elegir motor de base de datos.

### Opciones Consideradas
1. SQL Server
2. PostgreSQL
3. MySQL

### Decisión
**SQL Server (Development: LocalDB / Production: Azure SQL)**

### Justificación
- Integración nativa con .NET y EF Core
- Azure SQL para producción escala fácilmente
- Herramientas excelentes (SSMS, Azure Data Studio)
- Soporte enterprise si se necesita

### Alternativa
El código será compatible con PostgreSQL (EF Core lo permite) si en el futuro se necesita migrar.

---

## ADR-007: Email Service

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Contexto
Elegir servicio/librería para envío de emails.

### Decisión
**MailKit + SMTP configurable**

### Justificación
- MailKit es la librería más robusta para .NET
- SMTP configurable permite usar cualquier proveedor (SendGrid, Mailgun, AWS SES, SMTP propio)
- Templates HTML con variables dinámicas

### Implementación
```csharp
public interface IEmailService
{
    Task SendEmailAsync(string to, string subject, string template, object data);
    Task SendBulkEmailAsync(IEnumerable<EmailMessage> messages);
}
```

---

## ADR-008: Logging y Monitoreo

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Decisión
**Serilog + Structured Logging**

### Especificaciones
- Logs estructurados (JSON)
- Enriquecimiento con: TenantId, UserId, CorrelationId
- Sinks: Console (dev), File (rolling), y preparado para Seq/ELK/Application Insights

### Ejemplo
```csharp
Log.Information("User {UserId} logged in to tenant {TenantId}", userId, tenantId);
```

---

## ADR-009: Manejo de Errores

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Decisión
**Exception Handling Middleware + Result Pattern**

### Especificaciones
1. **Domain Exceptions**: Errores de negocio esperados
2. **Validation Exceptions**: Errores de validación (FluentValidation)
3. **Unhandled Exceptions**: Errores inesperados (500)

### Response Format
```json
{
  "success": false,
  "message": "Descripción del error",
  "errors": [
    { "field": "email", "message": "Email inválido" }
  ]
}
```

### Justificación
- Respuestas consistentes en toda la API
- Fácil de consumir desde el frontend
- Logs completos de errores sin exponer detalles sensibles

---

## ADR-010: Estrategia de Testing

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Decisión

| Tipo | Herramienta | Cobertura Target |
|------|-------------|------------------|
| Unit Tests | xUnit + Moq | Domain, Application |
| Integration Tests | xUnit + TestContainers | API + DB |
| E2E Tests | Cypress | Flujos críticos |

### Prioridades
1. Tests de lógica de negocio (Domain)
2. Tests de handlers/services (Application)
3. Tests de endpoints críticos (API)
4. E2E para flujos de auth y multi-tenancy

---

## ADR-011: Versionado de API

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Decisión
**URL Path Versioning: `/api/v1/...`**

### Justificación
- Más explícito y visible
- Fácil de documentar
- Compatible con todos los clientes

### Consecuencias
- Cuando haya breaking changes, crear `/api/v2/`
- Mantener v1 por período de deprecación

---

## ADR-012: Estado del Frontend

**Fecha:** 2024-01-20
**Estado:** ✅ Aprobado

### Contexto
Elegir estrategia de manejo de estado en Angular.

### Opciones Consideradas
1. NgRx (Redux pattern)
2. Signals + Services
3. Akita

### Decisión
**Signals + Services (built-in Angular 19)**

### Justificación
- Signals es nativo de Angular 17+ (mejorado en 19)
- Más simple que NgRx para este tamaño de aplicación
- Menos boilerplate
- Reactivo y performante

### Ejemplo
```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._user());
}
```

### Consecuencias
- (+) Código más limpio y simple
- (+) No requiere librerías externas
- (+) Buen rendimiento con fine-grained reactivity
- (-) Menos herramientas de debugging que Redux DevTools
- (-) Para apps muy grandes, NgRx podría ser mejor

---

## Historial de Cambios

| Fecha | ADR | Cambio |
|-------|-----|--------|
| 2024-01-20 | 001-012 | Creación inicial |
