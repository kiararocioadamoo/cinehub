import { Component, EventEmitter, Output, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { CHARACTERS, Character, Gender } from '../character-icons.data';

@Component({
  selector: 'app-character-picker',
  standalone: true,
  template: `
    <section class="picker-page">
      <h1>¿Cómo se sienten hoy?</h1>
      <p class="subtitle">Elegí un personaje icónico del cine como tu avatar.</p>

      <div class="columns">
        @for (pair of pairs; track pair.male.id) {
          <button
            type="button"
            class="character"
            [class.selected]="selectedId() === pair.male.id"
            [class.disabled]="genderRestriction() === 'female'"
            [disabled]="genderRestriction() === 'female'"
            (click)="onSelect(pair.male)"
          >
            <span class="poster">
              <img [src]="pair.male.image" [alt]="pair.male.name" loading="lazy" />
            </span>
            <span class="char-name">{{ pair.male.name }}</span>
            <span class="char-movie">{{ pair.male.movie }}</span>
          </button>

          <button
            type="button"
            class="character"
            [class.selected]="selectedId() === pair.female.id"
            [class.disabled]="genderRestriction() === 'male'"
            [disabled]="genderRestriction() === 'male'"
            (click)="onSelect(pair.female)"
          >
            <span class="poster">
              <img [src]="pair.female.image" [alt]="pair.female.name" loading="lazy" />
            </span>
            <span class="char-name">{{ pair.female.name }}</span>
            <span class="char-movie">{{ pair.female.movie }}</span>
          </button>
        }
      </div>
    </section>
  `,
  styles: `
    .picker-page {
      max-width: 520px;
      margin: 0 auto;
      padding: clamp(1.5rem, 5vw, 3rem) 1.25rem;
    }
    h1 {
      margin: 0 0 0.35rem;
      font-size: clamp(1.8rem, 5vw, 2.5rem);
      text-align: center;
    }
    .subtitle {
      margin: 0 0 2rem;
      color: var(--text-secondary);
      text-align: center;
    }
    .columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem 1.25rem;
      justify-items: center;
    }
    .character {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4rem;
      padding: 0;
      border: 2px solid transparent;
      border-radius: 8px;
      background: transparent;
      cursor: pointer;
      transition: border-color 0.18s, transform 0.18s, opacity 0.18s;
      overflow: hidden;
      width: 100%;
      max-width: 160px;
    }
    .character:hover:not(.disabled) {
      transform: translateY(-2px);
      border-color: var(--text-muted);
    }
    .character.selected {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-dim);
    }
    .character.disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    .poster {
      width: 100%;
      aspect-ratio: 1;
      border-radius: 6px;
      overflow: hidden;
    }
    .poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .char-name {
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.1;
    }
    .char-movie {
      font-size: 0.68rem;
      font-style: italic;
      color: var(--text-muted);
      line-height: 1;
    }
    @media (max-width: 420px) {
      .columns {
        gap: 0.6rem 0.75rem;
      }
      .character { max-width: 130px; }
      .char-name { font-size: 0.72rem; }
      .char-movie { font-size: 0.62rem; }
    }
  `,
})
export class CharacterPickerComponent {
  private authService = inject(AuthService);

  pairs = CHARACTERS;
  selectedId = signal<string | null>(null);

  @Output() characterSelected = new EventEmitter<Character>();

  genderRestriction = computed<Gender | null>(() => {
    const username = this.authService.username();
    if (username === 'santi') return 'male';
    if (username === 'kiara') return 'female';
    return null;
  });

  onSelect(character: Character) {
    this.selectedId.set(character.id);
    this.characterSelected.emit(character);
  }
}
