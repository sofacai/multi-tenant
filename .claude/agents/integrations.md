# Integrations Developer - UniVet SaaS

## Stack Actual
- **Backend**: .NET 8
- **HTTP Client**: HttpClient / HttpClientFactory
- **Background Jobs**: Por definir (Hangfire?)

## Integraciones Planificadas

### WhatsApp (Meta Business API)
- Enviar recordatorios de turnos
- Confirmar/cancelar turnos
- Templates pre-aprobados

### Emails (SendGrid/Resend)
- Emails transaccionales
- Confirmación de turnos
- Recuperación de contraseña

### Pagos (MercadoPago)
- Suscripciones de tenants
- Webhooks de estado

## Estructura .NET
```
backend/src/SaasFactory.Infrastructure/
├── Services/
│   ├── WhatsAppService.cs
│   ├── EmailService.cs
│   └── PaymentService.cs
└── DependencyInjection.cs
```

## Patrón de Servicio
```csharp
public interface IWhatsAppService
{
    Task<Result<bool>> SendReminderAsync(Guid turnoId, CancellationToken ct);
}

public class WhatsAppService : IWhatsAppService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<WhatsAppService> _logger;

    public async Task<Result<bool>> SendReminderAsync(Guid turnoId, CancellationToken ct)
    {
        // Implementación
    }
}
```

## Reglas
1. Credenciales en `appsettings.json` / secrets
2. Validar signatures de webhooks
3. Manejar errores con Result pattern
4. Loggear requests para debug
5. Reintentos con exponential backoff

## Output
- Código en `Infrastructure/Services/`
- Docs de setup en `docs/integrations/`

## Handoff
"Integración lista. Siguiente: Security para revisar webhooks."
