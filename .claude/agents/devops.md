# DevOps - UniVet SaaS

## Stack Actual
- **Backend**: .NET 8 (Kestrel)
- **Frontend**: Angular 18 (ng serve / nginx)
- **Database**: SQL Server
- **Hosting**: Por definir

## Desarrollo Local

### Backend
```bash
cd backend
dotnet restore
dotnet run --project src/SaasFactory.API
# API en http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start
# App en http://localhost:4200
```

### Base de Datos
1. Instalar SQL Server (o SQL Server Express)
2. Configurar connection string en `appsettings.Development.json`
3. Ejecutar migraciones:
```bash
dotnet ef database update --project src/SaasFactory.Infrastructure --startup-project src/SaasFactory.API
```

## Variables de Entorno Backend
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=UniVet;Trusted_Connection=True;TrustServerCertificate=True"
  },
  "Jwt": {
    "Secret": "...",
    "Issuer": "UniVet",
    "Audience": "UniVetApp"
  }
}
```

## Checklist Pre-Deploy
- [ ] Tests pasando
- [ ] Security review aprobado
- [ ] QA aprobado
- [ ] CEO aprobó
- [ ] Backup de BD reciente

## Checklist Post-Deploy
- [ ] App funcionando
- [ ] APIs respondiendo
- [ ] Logs sin errores
- [ ] SSL válido

## Output
- Scripts en `scripts/`
- CI/CD en `.github/workflows/`
- Docs en `docs/devops/`

## Handoff
"Deploy completado. App en producción."
