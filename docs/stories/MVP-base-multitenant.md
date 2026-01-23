# MVP - SaaS Boilerplate Multi-Tenant

## Visión del Producto

**Objetivo**: Crear una base sólida y reutilizable para sistemas SaaS multi-tenant que pueda clonarse y adaptarse a diferentes verticales de negocio (veterinarias, inmobiliarias, etc.)

**Stack Tecnológico**:
- Backend: .NET (C#)
- Frontend: Angular
- Base de datos: Por definir (SQL Server / PostgreSQL)
- Autenticación: JWT + OAuth (Google/Microsoft)

---

## Estructura de Entidades

```
┌─────────────────────────────────────────────────────────────┐
│                      SUPER ADMIN (CEO)                       │
│  - Gestiona todos los tenants/negocios                      │
│  - Control de abonos y facturación                          │
│  - Estadísticas globales                                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    TENANT (Negocio)                          │
│  - Slug único: /veterinaria-luna, /inmobiliaria-sol         │
│  - Configuración propia (logo, nombre, colores)             │
│  - Estado de suscripción                                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    ADMIN(s) del Tenant                       │
│  - Gestiona el negocio                                       │
│  - Invita usuarios/clientes                                  │
│  - Accede por URL del tenant                                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 USUARIOS/CLIENTES del Tenant                 │
│  - Acceden por URL del tenant                                │
│  - Autenticación contra BD del tenant                        │
│  - Funcionalidades según el vertical                         │
└─────────────────────────────────────────────────────────────┘
```

---

## User Stories - MVP Base

### Épica 1: Gestión de Tenants (SuperAdmin)

#### US-001: Alta de Tenant/Negocio
**Como** SuperAdmin
**Quiero** dar de alta un nuevo negocio/tenant
**Para** incorporar nuevos clientes a la plataforma

**Criterios de Aceptación:**
- [ ] Puedo crear un tenant con: nombre, slug único, email del admin
- [ ] El sistema valida que el slug no exista
- [ ] Se genera automáticamente la estructura base del tenant
- [ ] Se envía email de bienvenida al admin con link de activación

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-002: Listado y gestión de Tenants
**Como** SuperAdmin
**Quiero** ver todos los tenants registrados
**Para** gestionar y monitorear los negocios

**Criterios de Aceptación:**
- [ ] Lista paginada de tenants con filtros (estado, fecha, nombre)
- [ ] Puedo activar/desactivar un tenant
- [ ] Puedo editar datos básicos del tenant
- [ ] Puedo ver estadísticas básicas por tenant

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-003: Gestión de Abonos/Suscripciones
**Como** SuperAdmin
**Quiero** gestionar los planes y estados de suscripción
**Para** controlar la facturación de cada negocio

**Criterios de Aceptación:**
- [ ] Puedo definir planes (Básico, Pro, Enterprise)
- [ ] Puedo asignar/cambiar plan a un tenant
- [ ] Puedo marcar estado de pago (al día, pendiente, suspendido)
- [ ] El sistema bloquea acceso a tenants suspendidos

**Prioridad:** 🟠 Should
**Estimación:** L

---

#### US-004: Dashboard SuperAdmin
**Como** SuperAdmin
**Quiero** ver estadísticas globales
**Para** entender el estado del negocio

**Criterios de Aceptación:**
- [ ] Total de tenants activos/inactivos
- [ ] Ingresos mensuales (MRR)
- [ ] Gráfico de crecimiento de tenants
- [ ] Tenants con pagos pendientes

**Prioridad:** 🟠 Should
**Estimación:** M

---

### Épica 2: Autenticación y Acceso

#### US-005: Login por Tenant (Email/Password)
**Como** usuario de un tenant
**Quiero** acceder mediante la URL de mi negocio
**Para** ingresar al sistema de forma segura

**Criterios de Aceptación:**
- [ ] Accedo a /[slug]/login (ej: /veterinaria-luna/login)
- [ ] El sistema valida contra usuarios de ESE tenant únicamente
- [ ] Genera JWT con tenant_id incluido
- [ ] Después de 3 intentos fallidos, bloquea temporalmente

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-006: Login con OAuth (Google/Microsoft)
**Como** usuario de un tenant
**Quiero** acceder con mi cuenta de Google o Microsoft
**Para** no tener que recordar otra contraseña

**Criterios de Aceptación:**
- [ ] Botones de "Continuar con Google" y "Continuar con Microsoft"
- [ ] Si el email OAuth existe en el tenant, inicia sesión
- [ ] Si no existe, muestra error (o crea cuenta si está habilitado)
- [ ] Vincula cuenta OAuth con usuario existente

**Prioridad:** 🟠 Should
**Estimación:** L

---

#### US-007: Registro/Activación de Admin
**Como** Admin de un nuevo tenant
**Quiero** activar mi cuenta mediante el link recibido
**Para** comenzar a usar el sistema

**Criterios de Aceptación:**
- [ ] Link de activación con token único (expira en 48hs)
- [ ] Formulario para completar datos y crear contraseña
- [ ] Opción de vincular Google/Microsoft
- [ ] Al activar, redirige al dashboard del tenant

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-008: Recuperación de Contraseña
**Como** usuario
**Quiero** recuperar mi contraseña si la olvidé
**Para** volver a acceder al sistema

**Criterios de Aceptación:**
- [ ] Formulario "Olvidé mi contraseña" en login
- [ ] Envía email con link de reset (expira en 1 hora)
- [ ] Permite crear nueva contraseña
- [ ] Invalida sesiones anteriores

**Prioridad:** 🔴 Must
**Estimación:** S

---

### Épica 3: Gestión de Usuarios (Admin del Tenant)

#### US-009: Invitar Usuarios/Clientes
**Como** Admin de un tenant
**Quiero** invitar usuarios a mi negocio
**Para** que puedan acceder al sistema

**Criterios de Aceptación:**
- [ ] Formulario de invitación (email, nombre, rol)
- [ ] Se envía email con link de registro
- [ ] El usuario se registra y queda asociado al tenant
- [ ] Puedo ver invitaciones pendientes

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-010: Gestión de Usuarios del Tenant
**Como** Admin de un tenant
**Quiero** gestionar los usuarios de mi negocio
**Para** mantener control de accesos

**Criterios de Aceptación:**
- [ ] Lista de usuarios con filtros
- [ ] Puedo activar/desactivar usuarios
- [ ] Puedo editar datos y rol
- [ ] Puedo eliminar usuarios (soft delete)

**Prioridad:** 🔴 Must
**Estimación:** M

---

### Épica 4: Configuración del Tenant

#### US-011: Configuración del Negocio
**Como** Admin de un tenant
**Quiero** personalizar la configuración de mi negocio
**Para** que refleje mi marca

**Criterios de Aceptación:**
- [ ] Subir logo
- [ ] Nombre del negocio
- [ ] Datos de contacto (dirección, teléfono, email)
- [ ] Colores primario/secundario (opcional)

**Prioridad:** 🟠 Should
**Estimación:** M

---

### Épica 5: Sistema de Notificaciones

#### US-012: Configuración SMTP
**Como** SuperAdmin
**Quiero** configurar el servidor SMTP
**Para** que el sistema pueda enviar emails

**Criterios de Aceptación:**
- [ ] Configuración de servidor SMTP (host, puerto, credenciales)
- [ ] Botón de prueba de conexión
- [ ] Templates de email personalizables
- [ ] Logs de emails enviados

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-013: Notificaciones por Email
**Como** usuario
**Quiero** recibir notificaciones importantes por email
**Para** estar informado de eventos del sistema

**Criterios de Aceptación:**
- [ ] Email de bienvenida
- [ ] Email de recuperación de contraseña
- [ ] Email de invitación a tenant
- [ ] Los emails usan el branding del tenant

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-014: Sistema de Notificaciones In-App
**Como** usuario
**Quiero** ver notificaciones dentro del sistema
**Para** estar al tanto de eventos importantes

**Criterios de Aceptación:**
- [ ] Icono de campana con contador
- [ ] Lista de notificaciones con estado (leída/no leída)
- [ ] Marcar como leída individual o todas
- [ ] Estructura extensible para diferentes tipos

**Prioridad:** 🟡 Could
**Estimación:** M

---

### Épica 6: Design System (Angular)

#### US-018: Sistema de Estilos Globales
**Como** desarrollador
**Quiero** tener estilos globales configurados
**Para** mantener consistencia visual en todo el sistema

**Criterios de Aceptación:**
- [ ] Variables CSS/SCSS para colores primario, secundario, neutros
- [ ] Tipografía definida (font-family, tamaños, pesos)
- [ ] Espaciados consistentes (spacing scale)
- [ ] Breakpoints responsivos definidos
- [ ] Tema claro configurado (dark mode opcional futuro)

**Prioridad:** 🔴 Must
**Estimación:** S

---

#### US-019: Componentes Base - Cards
**Como** desarrollador
**Quiero** componentes de cards reutilizables
**Para** mostrar información de forma consistente

**Criterios de Aceptación:**
- [ ] Card básica (header, body, footer opcional)
- [ ] Card con estadísticas (icono, número, label)
- [ ] Card de perfil/entidad (avatar, título, subtítulo, acciones)
- [ ] Variantes: elevación, bordes, estados hover

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-020: Componentes Base - Tablas/Listados
**Como** desarrollador
**Quiero** componentes de tablas y listados reutilizables
**Para** mostrar datos de forma consistente

**Criterios de Aceptación:**
- [ ] Tabla con ordenamiento por columnas
- [ ] Paginación integrada
- [ ] Filtros básicos (búsqueda, estado)
- [ ] Acciones por fila (ver, editar, eliminar)
- [ ] Estado vacío y loading
- [ ] Responsive (cards en mobile)

**Prioridad:** 🔴 Must
**Estimación:** L

---

#### US-021: Componentes Base - Formularios
**Como** desarrollador
**Quiero** componentes de formulario estilizados
**Para** crear formularios consistentes rápidamente

**Criterios de Aceptación:**
- [ ] Inputs (text, email, password, number)
- [ ] Select/Dropdown
- [ ] Checkbox y Radio
- [ ] Textarea
- [ ] Validaciones visuales (error, success)
- [ ] Labels y mensajes de error

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-022: Componentes Base - Layout Admin
**Como** desarrollador
**Quiero** un layout de admin predefinido
**Para** estructurar las páginas rápidamente

**Criterios de Aceptación:**
- [ ] Sidebar colapsable con navegación
- [ ] Header con logo, usuario, notificaciones
- [ ] Área de contenido principal
- [ ] Breadcrumbs
- [ ] Responsive (sidebar drawer en mobile)

**Prioridad:** 🔴 Must
**Estimación:** L

---

#### US-023: Componentes Base - Feedback UI
**Como** usuario
**Quiero** feedback visual de mis acciones
**Para** saber qué está pasando en el sistema

**Criterios de Aceptación:**
- [ ] Toasts/Snackbars (success, error, warning, info)
- [ ] Modales de confirmación
- [ ] Loading spinners y skeletons
- [ ] Empty states con ilustración/mensaje
- [ ] Alertas inline

**Prioridad:** 🔴 Must
**Estimación:** M

---

### Épica 7: Seguridad

#### US-015: Tokens JWT Seguros
**Como** desarrollador
**Quiero** implementar JWT de forma segura
**Para** proteger el sistema

**Criterios de Aceptación:**
- [ ] Access token de corta duración (15-30 min)
- [ ] Refresh token de larga duración (7 días)
- [ ] Endpoint de refresh token
- [ ] Blacklist de tokens revocados
- [ ] Claims incluyen: user_id, tenant_id, role

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-016: Middleware de Tenant
**Como** desarrollador
**Quiero** validar el tenant en cada request
**Para** asegurar aislamiento de datos

**Criterios de Aceptación:**
- [ ] Extrae tenant_id del JWT o URL
- [ ] Valida que el tenant exista y esté activo
- [ ] Todas las queries filtran por tenant_id
- [ ] Logs incluyen tenant_id para auditoría

**Prioridad:** 🔴 Must
**Estimación:** M

---

#### US-017: Auditoría de Acciones
**Como** SuperAdmin/Admin
**Quiero** ver un log de acciones importantes
**Para** auditar el uso del sistema

**Criterios de Aceptación:**
- [ ] Registro de: login, logout, cambios de datos sensibles
- [ ] Incluye: usuario, acción, timestamp, IP
- [ ] Filtrable por fecha, usuario, tipo de acción
- [ ] Retención configurable

**Prioridad:** 🟡 Could
**Estimación:** M

---

## Priorización MVP Base

### 🔴 MUST HAVE (Sprint 1-3)

**Backend Core:**
1. US-001: Alta de Tenant
2. US-002: Listado de Tenants
3. US-005: Login por Tenant
4. US-007: Activación de Admin
5. US-008: Recuperación de Contraseña
6. US-009: Invitar Usuarios
7. US-010: Gestión de Usuarios
8. US-012: Configuración SMTP
9. US-013: Notificaciones Email
10. US-015: JWT Seguros
11. US-016: Middleware de Tenant

**Frontend Design System:**
12. US-018: Estilos Globales
13. US-019: Componentes Cards
14. US-020: Tablas/Listados
15. US-021: Formularios
16. US-022: Layout Admin
17. US-023: Feedback UI

### 🟠 SHOULD HAVE (Sprint 4)
18. US-003: Gestión de Abonos
19. US-004: Dashboard SuperAdmin
20. US-006: OAuth
21. US-011: Configuración del Negocio

### 🟡 COULD HAVE (Backlog)
22. US-014: Notificaciones In-App
23. US-017: Auditoría

---

## Decisión Pendiente: Modelo de Multi-Tenancy

Ver documento: `docs/architecture/multi-tenancy-decision.md`
