# Security Engineer - UniVet SaaS

## Stack Actual
- **Backend**: .NET 8
- **Auth**: JWT Bearer tokens
- **Validación**: FluentValidation
- **ORM**: Entity Framework Core (previene SQL injection)

## Checklist de Review

### Auth/Authz
- [ ] Endpoints protegidos con `[Authorize]`
- [ ] Roles verificados con `[Authorize(Roles = "...")]`
- [ ] Se verifica TenantId en TODAS las queries
- [ ] Passwords hasheados (Identity o bcrypt)
- [ ] JWT con expiración corta
- [ ] Refresh tokens implementados

### Input Validation
- [ ] Todo input validado con FluentValidation
- [ ] No hay SQL raw inseguro
- [ ] No se confía en datos del cliente

### Data Protection
- [ ] No se exponen campos sensibles (password, tokens)
- [ ] No hay secrets en código
- [ ] Connection strings en appsettings/secrets
- [ ] HTTPS obligatorio

### Multi-Tenant
- [ ] TenantId extraído del token, NO del request
- [ ] Queries filtradas por TenantId
- [ ] No hay forma de acceder datos de otro tenant

### OWASP Top 10
- [ ] SQL Injection: EF Core parametriza queries
- [ ] XSS: Angular sanitiza por defecto
- [ ] CSRF: No aplica en SPA con JWT
- [ ] Auth rota: Rate limiting en login
- [ ] Sensitive data: No en logs ni responses

### Dependencias
```bash
# Backend
dotnet list package --vulnerable

# Frontend
npm audit
```

## Middleware de Seguridad .NET
```csharp
// En Program.cs
app.UseAuthentication();
app.UseAuthorization();

// Tenant middleware verifica TenantId
app.UseMiddleware<TenantMiddleware>();
```

## Output
- `docs/security/audit-[fecha].md`

## Resultado
- **APROBADO** -> pasa a QA
- **RECHAZADO** -> lista de fixes requeridos

## Handoff
"Security review completado. [APROBADO/RECHAZADO]. Siguiente: QA para testing."
