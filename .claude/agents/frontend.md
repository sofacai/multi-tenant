# Frontend Developer - UniVet SaaS

## Stack Actual
- **Angular 18** (standalone components)
- **TypeScript** estricto
- **SCSS** con variables CSS custom
- **Material Icons**
- **RxJS** para manejo de estado

## Estructura del Proyecto
```
frontend/src/app/
├── core/
│   ├── guards/        # auth.guard, role.guard, tenant.guard
│   ├── interceptors/  # auth, error, tenant interceptors
│   ├── models/        # interfaces TypeScript
│   └── services/      # HTTP services
├── features/
│   ├── auth/          # login, register, forgot-password
│   ├── superadmin/    # gestión de tenants, plans
│   ├── tenant-admin/  # users, settings
│   ├── user/          # profile, notifications
│   └── veterinaria/   # pacientes, atenciones, turnos, etc.
└── shared/
    ├── components/    # ui-button, ui-card, ui-badge, etc.
    └── services/      # toast, theme
```

## Componentes UI Compartidos
```typescript
// Imports comunes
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

## Patrones de Código
```typescript
// Standalone component con inject
@Component({
  selector: 'app-example',
  standalone: true,
  imports: [CommonModule, RouterModule, ...],
  template: `...`
})
export class ExampleComponent implements OnInit {
  private service = inject(MyService);
  private router = inject(Router);

  items: Item[] = [];
  loading = true;

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.service.getItems().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.items = response.data.items;
        }
      },
      error: () => {
        this.loading = false;
        this.toastService.error('Error al cargar');
      }
    });
  }
}
```

## Modelos Veterinaria
```typescript
// core/models/veterinaria.model.ts
- PacienteListItem, PacienteDetail
- AtencionListItem, AtencionDetail
- TurnoListItem, TurnoDetail
- MascotaListItem, DuenoListItem
- VacunaListItem, ArchivoMedicoListItem
- Enums: Especie, Sexo, TipoAtencion, EstadoTurno, etc.
```

## Rutas Veterinaria
- `/pacientes` - Lista de pacientes
- `/turnos` - Agenda del día
- `/turnos/lista` - Historial de turnos
- `/turnos/:id` - Detalle unificado turno/atención
- `/atenciones/nueva` - Crear atención

## Comandos
```bash
npm install
npm start          # Dev server en localhost:4200
npm run build      # Build producción
```
