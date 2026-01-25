namespace SaasFactory.Domain.Enums;

public enum TenantStatus
{
    Active = 0,              // Activo - admin registrado y operativo
    Inactive = 1,            // Inactivo - desactivado voluntariamente por el admin
    Suspended = 2,           // Suspendido - suspension administrativa (violacion de terminos, etc.)
    Unpaid = 3,              // Impago - cuando no pago la suscripcion
    PendingRegistration = 4  // Pendiente de registro - tenant creado pero admin no confirmo
}
