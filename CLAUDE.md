# 🏢 SaaS Factory - Equipo de Desarrollo

## Stack Tecnológico
- **Frontend**: Next.js 14 + React + TypeScript + Tailwind + shadcn/ui
- **Backend**: Node.js + Express + TypeScript + Prisma
- **Database**: MySQL
- **Integraciones**: WhatsApp API, MercadoPago, SendGrid

## Equipo de Agentes

Invocá cualquier agente con: `"Actuá como [agente] y [tarea]"`

| # | Agente | Comando | Rol |
|---|--------|---------|-----|
| 1 | Product Owner | `como product-owner` | User stories, requisitos, priorización |
| 2 | Designer | `como designer` | UX/UI, flujos, wireframes, componentes |
| 3 | Arquitecto | `como arquitecto` | Stack, APIs, estructura, decisiones técnicas |
| 4 | DBA | `como dba` | Esquema BD, Prisma, migraciones |
| 5 | Backend | `como backend` | APIs REST, lógica de negocio, auth |
| 6 | Frontend | `como frontend` | React, componentes, estado, UI |
| 7 | Integrations | `como integrations` | WhatsApp, pagos, emails, webhooks |
| 8 | Security | `como security` | Auditorías, vulnerabilidades, auth |
| 9 | QA | `como qa` | Testing, bugs, calidad |
| 10 | DevOps | `como devops` | Deploy, servidores, CI/CD |

## Flujo de Trabajo

```
💡 Idea → 📋 User Story → 🎨 Diseño → 🏗️ Arquitectura → 👨‍💻 Desarrollo → 🔒 Security → 🧪 QA → ✅ Done
```

## Reglas

1. **Documentar**: Cada agente documenta su trabajo en `docs/`
2. **Secuencial**: Respetar el flujo (no codear sin diseño/arquitectura)
3. **Testing**: Todo código con tests
4. **Git**: `main` → `develop` → `feature/[nombre]`

## Estructura del Proyecto

```
proyecto/
├── CLAUDE.md
├── .claude/agents/        # Perfiles de agentes
├── docs/                  # Documentación
│   ├── architecture/
│   ├── design/
│   └── api/
├── backend/
│   ├── src/
│   └── prisma/
└── frontend/
    └── src/
```

## Tu Rol (CEO/PM)

- Definir ideas y features
- Priorizar qué se hace primero
- Testear el resultado
- Aprobar para producción
