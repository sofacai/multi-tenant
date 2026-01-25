# Tareas Pendientes - SaaS Factory

## 1. ABM Usuarios a nivel negocio ✅ COMPLETADO
- [x] Permitir suspender usuarios (ya existía activar/desactivar)
- [x] Permitir eliminar usuarios (implementado soft delete)
- [x] Gestión completa de usuarios por tenant

## 2. Registro y Estados del Tenant ✅ COMPLETADO
- [x] Loggear cuando el admin se registra por primera vez (evento RegistrationConfirmed en audit log)
- [x] Agregar estado "Pendiente Registro" para tenants que aún no tienen admin confirmado (PendingRegistration)
- [x] Estado "Registrado" cuando el admin ya completó el registro (cambia a Active, se guarda AdminConfirmedAt)
- [x] Revisar lógica de "Suspendido" vs "Inactivo" (diferenciados: Inactive=voluntario, Suspended=administrativo)

## 3. Planes ✅ COMPLETADO
- [x] Adaptar planes para Argentina (moneda ARS, formato $15.000, precios actualizados)
- [x] Pipe currencyAr para formato argentino (miles con ., decimales con ,, sin ,00 si entero)
- [x] Mantener límites maxUsers y maxClients en el modelo
- [x] Validación de límite de usuarios al invitar (bloquea si alcanzó el máximo del plan)
- [x] Página de detalle de plan con estadísticas

## 4. Notificaciones ✅ COMPLETADO
- [x] Sistema de notificaciones implementado (INotificationService)
- [x] Notificar cuando se registra un nuevo tenant (SuperAdmins reciben notificación)
- [x] Notificar cuando un admin confirma registro del tenant (SuperAdmins reciben notificación)
- [x] Notificar cuando un tenant llega al 80% del límite de usuarios (TenantAdmins reciben warning)
- [x] Notificar cuando un tenant alcanza el límite de usuarios (TenantAdmins reciben alerta)
- [x] Frontend actualizado con iconos y estilos para cada tipo de notificación

## 5. Auth y UX ✅ COMPLETADO
- [x] Páginas de Login mejoradas (SuperAdmin y Tenant)
- [x] Páginas de Register mejoradas
- [ ] Revisar flujo de "Olvidé contraseña" (requiere SMTP configurado para testing)

---

## Próximas Features (Backlog)

### Prioridad Alta
- [ ] Módulo de Clientes (para usar maxClients del plan)
- [ ] Notificaciones de límite de clientes
- [ ] Tests automatizados (unit + integration)

### Prioridad Media
- [ ] Recordatorios automáticos de facturas pendientes
- [ ] Dashboard: separar visualmente activos vs suspendidos
- [ ] Plan detail: mostrar listado de tenants suscritos

### Prioridad Baja
- [ ] Web Push Notifications
- [ ] Exportar reportes a Excel/PDF
- [ ] Soporte multi-idioma (i18n)
- [ ] OAuth con Google/Microsoft

---

## Credenciales de Test

**SuperAdmin:**
- URL: http://localhost:4200/spradmin/login
- Email: superadmin@saasfactory.com
- Password: SuperAdmin123!

**Demo Tenant Admin:**
- URL: http://localhost:4200/demo/login
- Email: admin@demo.com
- Password: Admin123!

---
*Última actualización: 25/01/2026 - QA Report completado*
