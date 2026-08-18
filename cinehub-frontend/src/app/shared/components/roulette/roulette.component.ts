import { Component, EventEmitter, Input, Output, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MediaType } from '../../../core/models/media.model';
import { TmdbImagePipe } from '../../pipes/tmdb-image.pipe';

export interface RouletteCandidate {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
}

const SEG_COLORS = ['#1f6feb', '#0b2b5e'];
const SPIN_DURATION_MS = 4600;

interface SegmentLabel {
  index: number;
  text: string;
  left: string;
  top: string;
}

@Component({
  selector: 'app-roulette',
  standalone: true,
  imports: [RouterLink, TmdbImagePipe],
  template: `
    <div class="overlay" (click)="onClose()">
      <div class="modal" (click)="$event.stopPropagation()">
        <button type="button" class="close" (click)="onClose()" aria-label="Cerrar">×</button>

        <header>
          <p>Ruleta</p>
          <h2>¿Qué vemos hoy?</h2>
        </header>

        @if (candidates.length === 0) {
          <p class="empty">No hay películas en la lista para girar.</p>
        } @else {
          <div class="stage">
            <div class="wheel-wrap">
              <div class="needle"></div>
              <div
                class="wheel"
                [style.background]="wheelBackground()"
                [style.transform]="'rotate(' + rotation() + 'deg)'"
                [class.spinning]="spinning()"
              >
                @for (label of labels(); track label.index) {
                  <span class="seg-label" [style.left]="label.left" [style.top]="label.top">
                    {{ label.text }}
                  </span>
                }
              </div>
              <div class="hub">@if (spinning()) { <span class="hub-ring"></span> } @else { <span>?</span> }</div>
            </div>

            <button type="button" class="spin-btn" (click)="spin()" [disabled]="spinning()">
              {{ spinning() ? 'Girando...' : 'Girar' }}
            </button>
          </div>
        }

        @if (winner(); as win) {
          <div class="result">
            <div class="result-poster">
              @if (win.posterPath) {
                <img [src]="win.posterPath | tmdbImage" [alt]="win.title" />
              } @else {
                <span>Sin poster</span>
              }
            </div>
            <div class="result-info">
              <span class="result-label">La suerte decidió</span>
              <strong class="result-title">{{ win.title }}</strong>
              <span class="result-meta">
                {{ win.releaseYear || 'Sin anio' }} · {{ win.mediaType === 'TV' ? 'Serie' : 'Pelicula' }}
              </span>
            </div>
            <div class="result-actions">
              <a
                class="btn ghost"
                [routerLink]="['/catalog', win.tmdbId]"
                [queryParams]="{ mediaType: win.mediaType }"
                (click)="onClose()"
              >Ver detalle</a>
              <button type="button" class="btn primary" (click)="markWatched.emit(win)">Marcar como vista</button>
              <button type="button" class="btn ghost" (click)="spin()">Girar de nuevo</button>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .overlay {
      position: fixed;
      inset: 0;
      z-index: 200;
      display: grid;
      place-items: center;
      padding: 1rem;
      background: rgba(4, 8, 16, 0.78);
      backdrop-filter: blur(6px);
    }
    .modal {
      position: relative;
      width: min(470px, 100%);
      max-height: 92vh;
      overflow-y: auto;
      scrollbar-width: none;
      padding: clamp(1.25rem, 4vw, 2rem);
      border: 1px solid var(--border);
      border-radius: 16px;
      background: var(--bg-card);
      box-shadow: var(--shadow);
    }
    .modal::-webkit-scrollbar { display: none; }
    .close {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 34px;
      height: 34px;
      border: 1px solid var(--border);
      border-radius: 50%;
      background: transparent;
      color: var(--text-secondary);
      font-size: 1.3rem;
      line-height: 1;
      cursor: pointer;
    }
    .close:hover { border-color: var(--accent); color: var(--accent-hover); }
    header p {
      margin: 0 0 0.25rem;
      color: var(--accent);
      font-size: 0.75rem;
      font-weight: 900;
      text-transform: uppercase;
    }
    header h2 { margin: 0; font-size: clamp(1.4rem, 5vw, 1.8rem); }
    .empty { padding: 1rem 0; color: var(--text-secondary); text-align: center; }
    .stage { display: grid; justify-items: center; gap: 1.25rem; padding: 1.25rem 0 0.5rem; }
    .wheel-wrap { position: relative; display: grid; place-items: center; padding-top: 22px; }
    .needle {
      position: absolute;
      top: 0;
      left: 50%;
      z-index: 6;
      width: 0;
      height: 0;
      border-left: 15px solid transparent;
      border-right: 15px solid transparent;
      border-top: 30px solid var(--accent-hover);
      transform: translateX(-50%);
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.45));
    }
    .wheel {
      position: relative;
      width: min(320px, 76vw);
      aspect-ratio: 1;
      border: 6px solid var(--bg-elevated);
      border-radius: 50%;
      box-shadow:
        inset 0 0 0 3px rgba(148, 163, 184, 0.14),
        var(--shadow);
    }
    .wheel.spinning { transition: transform 4.5s cubic-bezier(0.16, 0.85, 0.12, 1); }
    .seg-label {
      position: absolute;
      max-width: 112px;
      overflow: hidden;
      color: #fff;
      font-size: 0.72rem;
      font-weight: 700;
      text-align: center;
      text-overflow: ellipsis;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.55);
      white-space: nowrap;
      transform: translate(-50%, -50%);
      pointer-events: none;
    }
    .hub {
      position: absolute;
      display: grid;
      place-items: center;
      width: 58px;
      height: 58px;
      border: 4px solid var(--border);
      border-radius: 50%;
      background: var(--bg-secondary);
      color: var(--accent);
      font-size: 1.5rem;
      font-weight: 900;
      box-shadow: var(--shadow);
    }
    .hub-ring {
      width: 22px;
      height: 22px;
      border: 3px solid var(--accent-dim);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin-ring 0.8s linear infinite;
    }
    .spin-btn {
      min-width: 150px;
      min-height: 44px;
      border: 0;
      border-radius: var(--radius);
      background: var(--accent);
      color: var(--accent-ink);
      cursor: pointer;
      font-weight: 900;
      font-size: 1rem;
    }
    .spin-btn:hover { background: var(--accent-hover); }
    .spin-btn:disabled { opacity: 0.65; cursor: not-allowed; }
    .result {
      display: grid;
      grid-template-columns: 76px 1fr;
      gap: 0.9rem;
      margin-top: 0.5rem;
      padding: 1rem;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: rgba(11, 16, 32, 0.5);
      animation: pop 0.3s ease;
    }
    .result-poster {
      display: grid;
      width: 76px;
      aspect-ratio: 2 / 3;
      place-items: center;
      overflow: hidden;
      border-radius: 6px;
      background: var(--bg-elevated);
      color: var(--text-muted);
      font-size: 0.7rem;
    }
    .result-poster img { width: 100%; height: 100%; object-fit: cover; }
    .result-info { display: grid; gap: 0.25rem; align-content: center; min-width: 0; }
    .result-label { color: var(--accent); font-size: 0.72rem; font-weight: 900; text-transform: uppercase; }
    .result-title { font-size: 1.15rem; line-height: 1.2; }
    .result-meta { color: var(--text-secondary); font-size: 0.85rem; }
    .result-actions { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .btn {
      min-height: 36px;
      padding: 0 0.85rem;
      border-radius: var(--radius);
      cursor: pointer;
      font-weight: 800;
      font-size: 0.85rem;
      text-decoration: none;
    }
    .btn.primary { border: 0; background: var(--accent); color: var(--accent-ink); }
    .btn.primary:hover { background: var(--accent-hover); }
    .btn.ghost {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text-secondary);
    }
    .btn.ghost:hover { border-color: var(--accent); color: var(--accent-hover); }
    @keyframes spin-ring { to { transform: rotate(360deg); } }
    @keyframes pop {
      from { opacity: 0; transform: scale(0.94); }
      to { opacity: 1; transform: scale(1); }
    }
    @media (max-width: 420px) {
      .result { grid-template-columns: 60px 1fr; }
      .result-poster { width: 60px; }
    }
  `,
})
export class RouletteComponent implements OnInit, OnDestroy {
  @Input() candidates: RouletteCandidate[] = [];
  @Output() close = new EventEmitter<void>();
  @Output() markWatched = new EventEmitter<RouletteCandidate>();

  rotation = signal(0);
  spinning = signal(false);
  winner = signal<RouletteCandidate | null>(null);

  private timer: ReturnType<typeof setTimeout> | null = null;

  segAngle = computed(() => (this.candidates.length ? 360 / this.candidates.length : 0));

  wheelBackground = computed(() => {
    const angle = this.segAngle();
    if (!this.candidates.length) return 'var(--bg-elevated)';
    return `repeating-conic-gradient(${SEG_COLORS[0]} 0deg ${angle}deg, ${SEG_COLORS[1]} ${angle}deg ${2 * angle}deg)`;
  });

  showLabels = computed(() => this.candidates.length <= 16);

  labels = computed<SegmentLabel[]>(() => {
    const count = this.candidates.length;
    if (!count || !this.showLabels()) return [];
    const angle = this.segAngle();
    const radius = 40;
    return this.candidates.map((candidate, index) => {
      const mid = ((index + 0.5) * angle * Math.PI) / 180;
      return {
        index,
        text: candidate.title,
        left: `${50 + radius * Math.sin(mid)}%`,
        top: `${50 - radius * Math.cos(mid)}%`,
      };
    });
  });

  ngOnInit() {
    document.body.classList.add('modal-open');
  }

  ngOnDestroy() {
    document.body.classList.remove('modal-open');
    if (this.timer) clearTimeout(this.timer);
  }

  spin() {
    const count = this.candidates.length;
    if (count === 0 || this.spinning()) return;

    this.winner.set(null);
    this.spinning.set(true);

    const index = Math.floor(Math.random() * count);
    const angle = this.segAngle();
    const delta = 360 - (index + 0.5) * angle;
    const target = Math.floor(this.rotation() / 360) * 360 + 360 * 6 + delta;

    this.rotation.set(target);

    this.timer = setTimeout(() => {
      this.winner.set(this.candidates[index]);
      this.spinning.set(false);
      this.timer = null;
    }, SPIN_DURATION_MS);
  }

  onClose() {
    if (this.spinning()) return;
    this.close.emit();
  }
}
