import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="landing-container">
      <div class="landing-content">
        <h1>Aca va la landing</h1>
        <p>Proximamente...</p>
      </div>
    </div>
  `,
  styles: [`
    .landing-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--primary) 0%, #8b5cf6 100%);
    }

    .landing-content {
      text-align: center;
      color: white;
    }

    h1 {
      font-size: 3rem;
      margin-bottom: var(--space-4);
      font-weight: 300;
    }

    p {
      font-size: 1.5rem;
      opacity: 0.8;
    }
  `]
})
export class LandingComponent {}
