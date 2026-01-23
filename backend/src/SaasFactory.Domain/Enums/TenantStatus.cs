namespace SaasFactory.Domain.Enums;

public enum TenantStatus
{
    Active = 0,
    Inactive = 1,
    Suspended = 2,
    Unpaid = 3  // Impago - cuando no pagó la suscripción
}
