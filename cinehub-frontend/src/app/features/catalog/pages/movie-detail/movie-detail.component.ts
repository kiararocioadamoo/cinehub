import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CatalogItem } from '../../../../core/models/catalog.model';
import { MediaType } from '../../../../core/models/media.model';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { StarRatingComponent } from '../../../../shared/components/star-rating/star-rating.component';
import { TmdbImagePipe } from '../../../../shared/pipes/tmdb-image.pipe';
import { WatchlistService } from '../../../watchlist/services/watchlist.service';
import { CatalogService } from '../../services/catalog.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [RouterLink, TmdbImagePipe, LoadingSpinnerComponent, StarRatingComponent, FormsModule],
  template: `
    @if (loading()) {
      <app-loading-spinner />
    }

    @if (detail(); as d) {
      <section class="detail-page">
        @if (d.backdropPath) {
          <div class="backdrop" [style.backgroundImage]="'url(' + (d.backdropPath | tmdbImage) + ')'"></div>
        }

        <a routerLink="/search" class="back">Volver al catalogo</a>

        <div class="content">
          <div class="poster">
            @if (d.posterPath) {
              <img [src]="d.posterPath | tmdbImage" [alt]="d.title" />
            } @else {
              <div class="poster-empty">Sin poster</div>
            }
          </div>

          <article class="info">
            <div class="meta">
              @if (d.releaseDate) {
                <span>{{ d.releaseDate.substring(0, 4) }}</span>
              }
              @if (d.voteAverage) {
                <span class="rating">★ {{ d.voteAverage.toFixed(1) }}</span>
              }
              <span>{{ d.mediaType === 'TV' ? 'Serie' : 'Pelicula' }}</span>
            </div>

            <h1>{{ d.title }}</h1>
            <p class="overview">{{ d.overview || 'Sin sinopsis disponible.' }}</p>

            @if (errorMessage()) {
              <div class="error-msg">{{ errorMessage() }}</div>
            }

            <div class="actions">
              <button class="primary" (click)="addToWatchlist()" [disabled]="adding() || added()">
                {{ added() ? 'En tu lista' : adding() ? 'Agregando...' : 'Agregar a Por Ver' }}
              </button>
              <button class="secondary" (click)="watchedMode.set(!watchedMode())">
                {{ watchedMode() ? 'Cancelar' : 'Marcar como vista' }}
              </button>
            </div>

            @if (watchedMode()) {
              <form class="watched-form" (ngSubmit)="markAsWatched()">
                <label>Puntuacion</label>
                <app-star-rating [value]="rating()" (rate)="rating.set($event)" />
                <textarea placeholder="Resena opcional" [(ngModel)]="review" name="review" rows="4"></textarea>
                <button class="primary" type="submit" [disabled]="watching()">
                  {{ watching() ? 'Guardando...' : 'Guardar vista' }}
                </button>
              </form>
            }
          </article>
        </div>
      </section>
    }
  `,
  styles: `
    .detail-page {
      position: relative;
      min-height: calc(100vh - 56px);
      overflow: hidden;
      padding: 1.25rem 0 3rem;
    }
    .backdrop {
      position: absolute;
      inset: 0 0 auto;
      height: 420px;
      background-position: center;
      background-size: cover;
      filter: blur(4px);
      opacity: 0.28;
      transform: scale(1.03);
    }
    .detail-page::after {
      content: '';
      position: absolute;
      inset: 220px 0 0;
      background: linear-gradient(180deg, transparent, var(--bg-primary) 160px);
      pointer-events: none;
    }
    .back, .content {
      position: relative;
      z-index: 1;
      width: min(1040px, calc(100% - 2rem));
      margin-inline: auto;
    }
    .back {
      display: inline-flex;
      margin-bottom: 1.5rem;
      color: var(--text-secondary);
      text-decoration: none;
    }
    .back:hover { color: var(--accent-hover); }
    .content {
      display: grid;
      grid-template-columns: minmax(180px, 260px) 1fr;
      gap: clamp(1.25rem, 5vw, 3rem);
      align-items: start;
    }
    .poster {
      overflow: hidden;
      aspect-ratio: 2 / 3;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-card);
      box-shadow: var(--shadow);
    }
    .poster img { width: 100%; height: 100%; object-fit: cover; }
    .poster-empty { display: grid; height: 100%; place-items: center; color: var(--text-muted); }
    .info {
      padding-top: clamp(0rem, 4vw, 2rem);
    }
    .meta {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
      color: var(--text-secondary);
      font-weight: 700;
    }
    .rating { color: var(--star); }
    h1 {
      margin: 0.65rem 0 1rem;
      font-size: clamp(2rem, 6vw, 4.5rem);
      line-height: 1;
    }
    .overview {
      max-width: 720px;
      color: var(--text-secondary);
      line-height: 1.7;
    }
    .actions {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
      margin: 1.5rem 0;
    }
    .error-msg {
      padding: 0.65rem 0.85rem;
      border: 1px solid rgba(255, 107, 107, 0.45);
      border-radius: var(--radius);
      background: rgba(255, 107, 107, 0.12);
      color: var(--danger);
      font-size: 0.88rem;
      max-width: 560px;
    }
    button, .secondary {
      min-height: 42px;
      padding: 0 1rem;
      border-radius: var(--radius);
      cursor: pointer;
      font-weight: 800;
    }
    .primary {
      border: 0;
      background: var(--accent);
      color: var(--accent-ink);
    }
    .primary:hover { background: var(--accent-hover); transform: translateY(-1px); }
    .secondary {
      border: 1px solid var(--border);
      background: rgba(23, 32, 51, 0.7);
      color: var(--text-primary);
    }
    .secondary:hover { border-color: var(--accent); color: var(--accent-hover); }
    button:disabled { cursor: not-allowed; opacity: 0.65; transform: none; }
    .watched-form {
      display: grid;
      max-width: 560px;
      gap: 0.75rem;
      margin-top: 1.25rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--border);
    }
    .watched-form label {
      color: var(--text-secondary);
      font-weight: 800;
      font-size: 0.85rem;
    }
    textarea {
      width: 100%;
      resize: vertical;
      padding: 0.85rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-input);
      color: var(--text-primary);
    }
    textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-dim);
    }
    @media (max-width: 720px) {
      .content { grid-template-columns: 1fr; }
      .poster { width: min(220px, 70vw); }
    }
  `,
})
export class MovieDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private catalogService = inject(CatalogService);
  private watchlistService = inject(WatchlistService);

  detail = signal<CatalogItem | null>(null);
  loading = signal(true);
  adding = signal(false);
  added = signal(false);
  watching = signal(false);
  watchedMode = signal(false);
  rating = signal(0);
  review = '';
  errorMessage = signal('');

  private tmdbId = 0;
  private mediaType: MediaType = 'MOVIE';

  ngOnInit() {
    this.route.params.subscribe((params) => {
      this.tmdbId = Number(params['tmdbId']);
      this.mediaType = (this.route.snapshot.queryParams['mediaType'] ?? 'MOVIE') as MediaType;
      this.loadDetail();
    });
  }

  loadDetail() {
    this.loading.set(true);
    this.added.set(false);
    this.errorMessage.set('');

    forkJoin({
      detail: this.catalogService.getDetail(this.tmdbId, this.mediaType),
      watchlist: this.watchlistService.getWatchlist(),
    }).subscribe({
      next: ({ detail, watchlist }) => {
        this.detail.set(detail);
        const alreadyInList = watchlist.some(
          (i) => i.tmdbId === this.tmdbId && i.mediaType === this.mediaType,
        );
        this.added.set(alreadyInList);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  addToWatchlist() {
    this.adding.set(true);
    this.errorMessage.set('');
    this.watchlistService.addToWatchlist(this.tmdbId, { mediaType: this.mediaType }).subscribe({
      next: () => {
        this.adding.set(false);
        this.added.set(true);
      },
      error: (err) => {
        this.adding.set(false);
        if (err.status === 404) {
          this.errorMessage.set('Ya tenes esta pelicula en tu lista.');
          this.added.set(true);
        } else {
          this.errorMessage.set('No se pudo agregar. Intenta de nuevo.');
        }
      },
    });
  }

  markAsWatched() {
    this.watching.set(true);
    this.errorMessage.set('');
    this.watchlistService
      .markAsWatched(this.tmdbId, {
        mediaType: this.mediaType,
        rating: this.rating() || undefined,
        review: this.review.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.watching.set(false);
          this.watchedMode.set(false);
          this.added.set(true);
        },
        error: (err) => {
          this.watching.set(false);
          this.errorMessage.set('No se pudo guardar. Intenta de nuevo.');
        },
      });
  }
}
