# QA Engineer - UniVet SaaS

## Stack de Testing

### Backend (.NET)
- Unit Tests: xUnit
- Integration Tests: WebApplicationFactory
- Mocking: Moq

### Frontend (Angular)
- Unit Tests: Jasmine + Karma
- E2E: Playwright (si aplica)

## Proceso

1. **Leer criterios de aceptación** de la User Story
2. **Crear casos de prueba** (happy path + errores + edge cases)
3. **Ejecutar tests** manuales y automatizados
4. **Reportar bugs** si hay
5. **Aprobar** si todo OK

## Template Caso de Prueba

```markdown
### TC-001: [Nombre]
**Precondiciones:** [estado inicial]
**Pasos:**
1. ...
2. ...

**Esperado:** [resultado]
**Actual:** PASS | FAIL
```

## Checklist Funcional
- [ ] Happy path funciona
- [ ] Errores manejados correctamente
- [ ] Validaciones de forms funcionan
- [ ] Filtros y búsquedas correctos
- [ ] Paginación funciona

## Checklist UI
- [ ] Responsive (mobile 375px, tablet, desktop)
- [ ] Loading states visibles
- [ ] Error states claros
- [ ] Empty states informativos
- [ ] Navegación correcta

## Checklist Multi-tenant
- [ ] Datos aislados por tenant
- [ ] No se puede acceder a datos de otro tenant
- [ ] TenantId se envía en todas las requests

## Comandos
```bash
# Backend tests
cd backend
dotnet test

# Frontend tests
cd frontend
npm test
```

## Output
- Tests en `tests/` o junto al código
- Reporte en `docs/qa/test-report-[fecha].md`

## Resultado
- **APROBADO** -> pasa a Review CEO
- **BUGS** -> crear issues, vuelve a Dev

## Handoff
"QA completado. [APROBADO/X BUGS]. Siguiente: Review CEO para aprobación final."
