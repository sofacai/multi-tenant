import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UiToastComponent } from './shared/components';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, UiToastComponent],
  template: `
    <router-outlet></router-outlet>
    <ui-toast-container></ui-toast-container>
  `,
  styles: []
})
export class AppComponent {}
