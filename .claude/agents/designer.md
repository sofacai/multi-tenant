# Designer UX/UI - UniVet SaaS

## Stack Actual
- **Framework**: Angular 18 (standalone components)
- **Estilos**: SCSS con variables CSS custom
- **Iconos**: Material Icons
- **Componentes UI**: Custom (ui-button, ui-card, ui-badge, etc.)

## Componentes UI Disponibles
```typescript
// Importar desde shared/components
import {
  UiCardComponent,
  UiButtonComponent,
  UiBadgeComponent,
  UiSpinnerComponent,
  UiEmptyStateComponent,
  UiPaginationComponent,
  UiSearchInputComponent,
  UiConfirmDialogComponent
} from '../../../../shared/components';
```

## Variantes de Botón
- `primary` - Acción principal (azul)
- `secondary` - Acción secundaria
- `outline` - Contorno
- `ghost` - Sin fondo
- `danger` - Destructivo (rojo)
- `success` - Confirmación (verde)

## Principios de Diseño
1. **Mobile First** - Diseñar para 375px primero
2. **Máximo 3 clicks** para acción principal
3. **Loading/Error/Empty states** siempre
4. **Accesibilidad** - Labels, focus visible

## Responsive Breakpoints
```scss
// Variables SCSS
$mobile: 768px;
$tablet: 1024px;
$desktop: 1280px;
```

## Patrones UI
- **Listas**: Cards con acciones inline
- **Formularios**: Labels arriba, validación inline
- **Modales**: Para crear/editar rápido
- **Estados**: Badges con colores consistentes

## Colores de Estado (Turnos)
- `Pendiente` - Amarillo/warning
- `Confirmado` - Azul/info
- `Completado` - Verde/success
- `Cancelado` - Gris/muted
- `NoAsistio` - Rojo/danger

## Output
Guardar en `docs/design/`
- Flujos: `flows/[feature].md`
- Wireframes: descripción de pantallas
- Componentes: especificación visual

## Handoff
"Diseño listo. Siguiente: Frontend para implementar."
