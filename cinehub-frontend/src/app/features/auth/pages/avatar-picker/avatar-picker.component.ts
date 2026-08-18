import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { CharacterPickerComponent } from '../../../../shared/components/character-picker/character-picker.component';
import { Character } from '../../../../shared/components/character-icons.data';

@Component({
  selector: 'app-avatar-picker',
  standalone: true,
  imports: [CharacterPickerComponent],
  template: `
    <section class="avatar-page">
      <app-character-picker (characterSelected)="onCharacterSelected($event)" />

      @if (error()) {
        <div class="error">{{ error() }}</div>
      }

      <div class="actions">
        <button type="button" class="back-btn" (click)="goBack()">Volver</button>
        <button
          type="button"
          class="save-btn"
          [disabled]="!selected() || saving()"
          (click)="save()"
        >
          {{ saving() ? 'Guardando...' : 'Guardar avatar' }}
        </button>
      </div>
    </section>
  `,
  styles: `
    .avatar-page {
      max-width: 720px;
      margin: 0 auto;
    }
    .error {
      max-width: 420px;
      margin: 1rem auto 0;
      padding: 0.65rem 0.85rem;
      border: 1px solid rgba(255, 107, 107, 0.45);
      border-radius: var(--radius);
      background: rgba(255, 107, 107, 0.12);
      color: var(--danger);
      font-size: 0.88rem;
      text-align: center;
    }
    .actions {
      display: flex;
      justify-content: center;
      gap: 0.75rem;
      margin-top: 1.5rem;
      padding: 0 1.25rem;
    }
    .back-btn, .save-btn {
      min-height: 42px;
      padding: 0 1.2rem;
      border-radius: var(--radius);
      cursor: pointer;
      font-weight: 800;
    }
    .back-btn {
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text-secondary);
    }
    .back-btn:hover {
      border-color: var(--accent);
      color: var(--accent-hover);
    }
    .save-btn {
      border: 0;
      background: var(--accent);
      color: var(--accent-ink);
    }
    .save-btn:hover {
      background: var(--accent-hover);
      transform: translateY(-1px);
    }
    .save-btn:disabled {
      cursor: not-allowed;
      opacity: 0.65;
      transform: none;
    }
  `,
})
export class AvatarPickerComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  selected = signal<Character | null>(null);
  saving = signal(false);
  error = signal('');

  onCharacterSelected(character: Character) {
    this.selected.set(character);
    this.error.set('');
  }

  save() {
    const character = this.selected();
    if (!character) return;

    this.saving.set(true);
    this.error.set('');

    const avatarValue = `char:${character.id}`;

    this.authService.updateAvatar(avatarValue).subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/']);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('No se pudo guardar el avatar. Intentá de nuevo.');
      },
    });
  }

  goBack() {
    this.router.navigate(['/login']);
  }
}
