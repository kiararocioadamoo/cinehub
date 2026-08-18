import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogItem } from '../../../../core/models/catalog.model';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { MovieCardComponent } from '../../../../shared/components/movie-card/movie-card.component';
import { TmdbImagePipe } from '../../../../shared/pipes/tmdb-image.pipe';
import { CatalogService } from '../../services/catalog.service';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [FormsModule, MovieCardComponent, LoadingSpinnerComponent, TmdbImagePipe],
  template: `
    <section class="home-page">
      <div class="topbar">
        <div>
          <p class="eyebrow">{{ searchMode() ? 'Busqueda' : 'Ranking TMDB' }}</p>
          <h1>{{ searchMode() ? 'Resultados para "' + lastQuery() + '"' : 'Las mejores historias para elegir juntos.' }}</h1>
        </div>

        <form class="quick-search" (ngSubmit)="search()">
          <input
            type="search"
            placeholder="Buscar pelicula o serie..."
            [(ngModel)]="query"
            name="query"
            autocomplete="off"
          />
          <button type="submit" [disabled]="loading()">Buscar</button>
        </form>
      </div>

      @if (loading()) {
        <app-loading-spinner />
      }

      @if (error()) {
        <div class="error">{{ error() }}</div>
      }

      @if (!loading() && featured(); as item) {
        <article class="featured">
          @if (item.backdropPath || item.posterPath) {
            <img [src]="(item.backdropPath || item.posterPath) | tmdbImage" [alt]="item.title" />
          }
          <div class="featured-copy">
            <span class="badge">{{ searchMode() ? 'Mejor coincidencia' : 'Mejor rankeada' }}</span>
            <h2>{{ item.title }}</h2>
            <p>{{ item.overview || 'Sin sinopsis disponible.' }}</p>
            <div class="meta">
              @if (item.voteAverage) {
                <span>★ {{ item.voteAverage.toFixed(1) }}</span>
              }
              @if (item.releaseDate) {
                <span>{{ item.releaseDate.substring(0, 4) }}</span>
              }
              <span>{{ item.mediaType === 'TV' ? 'Serie' : 'Pelicula' }}</span>
            </div>
          </div>
        </article>
      }

      @if (!loading() && results().length > 0) {
        <div class="section-title">
          <h2>{{ searchMode() ? 'Encontramos esto' : 'Ranking destacado' }}</h2>
          @if (searchMode()) {
            <button type="button" class="ghost" (click)="loadRanking()">Volver al ranking</button>
          }
        </div>

        <div class="results-grid">
          @for (item of results(); track item.mediaType + '-' + item.tmdbId) {
            <app-movie-card
              [tmdbId]="item.tmdbId"
              [title]="item.title"
              [posterPath]="item.posterPath"
              [releaseYear]="item.releaseDate?.substring(0, 4) ?? null"
              [voteAverage]="item.voteAverage"
              [mediaType]="item.mediaType"
            />
          }
        </div>
      } @else if (!loading() && searched()) {
        <p class="empty">No se encontraron resultados.</p>
      }
    </section>
  `,
  styles: `
    .home-page {
      width: min(1180px, calc(100% - 2rem));
      margin: 0 auto;
      padding: clamp(1.5rem, 5vw, 3rem) 0;
    }
    .topbar {
      display: grid;
      grid-template-columns: 1fr minmax(280px, 420px);
      gap: 1rem;
      align-items: start;
      margin-bottom: 1.25rem;
    }
    .eyebrow {
      margin: 0 0 0.45rem;
      color: var(--accent);
      font-size: 0.8rem;
      font-weight: 900;
      text-transform: uppercase;
    }
    h1 {
      max-width: 760px;
      margin: 0;
      font-size: clamp(2rem, 5vw, 3.8rem);
      line-height: 1.03;
    }
    .quick-search {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 0.55rem;
      padding: 0.45rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: rgba(23, 32, 51, 0.72);
    }
    .quick-search:focus-within {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-dim);
    }
    input {
      min-width: 0;
      border: 0;
      background: transparent;
      color: var(--text-primary);
      padding: 0.65rem;
    }
    input:focus { outline: none; }
    button {
      border: 0;
      border-radius: 6px;
      background: var(--accent);
      color: var(--accent-ink);
      cursor: pointer;
      font-weight: 900;
      padding: 0 0.85rem;
    }
    button:hover { background: var(--accent-hover); }
    button:disabled { opacity: 0.65; cursor: not-allowed; }
    .featured {
      position: relative;
      display: grid;
      min-height: 330px;
      overflow: hidden;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-card);
      box-shadow: var(--shadow);
      margin: 1.5rem 0;
    }
    .featured img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.42;
    }
    .featured::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, rgba(11, 16, 32, 0.96), rgba(11, 16, 32, 0.36));
    }
    .featured-copy {
      position: relative;
      z-index: 1;
      display: grid;
      align-content: end;
      max-width: 680px;
      padding: clamp(1.25rem, 5vw, 2rem);
    }
    .badge {
      width: fit-content;
      margin-bottom: 0.8rem;
      padding: 0.35rem 0.55rem;
      border-radius: 999px;
      background: var(--accent-dim);
      color: var(--accent-hover);
      font-size: 0.78rem;
      font-weight: 900;
    }
    .featured h2 {
      margin: 0 0 0.75rem;
      font-size: clamp(1.8rem, 5vw, 3.5rem);
      line-height: 1;
    }
    .featured p {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.65;
    }
    .meta {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
      margin-top: 1rem;
      color: var(--text-primary);
      font-weight: 800;
    }
    .section-title {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      align-items: center;
      margin: 1.5rem 0 1rem;
    }
    .section-title h2 { margin: 0; }
    .ghost {
      min-height: 36px;
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text-secondary);
    }
    .ghost:hover { border-color: var(--accent); color: var(--accent-hover); }
    .results-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 1rem;
    }
    .error, .empty {
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: rgba(23, 32, 51, 0.72);
      color: var(--text-secondary);
      padding: 1rem;
    }
    .error {
      border-color: rgba(255, 107, 107, 0.45);
      color: var(--danger);
    }
    @media (max-width: 780px) {
      .topbar { grid-template-columns: 1fr; }
    }
    @media (max-width: 520px) {
      .quick-search { grid-template-columns: 1fr; }
      .quick-search button { min-height: 40px; }
    }
  `,
})
export class SearchComponent implements OnInit {
  private catalogService = inject(CatalogService);

  query = '';
  results = signal<CatalogItem[]>([]);
  loading = signal(false);
  error = signal('');
  searched = signal(false);
  searchMode = signal(false);
  lastQuery = signal('');
  featured = computed(() => this.results()[0] ?? null);

  ngOnInit() {
    this.loadRanking();
  }

  loadRanking() {
    this.loading.set(true);
    this.error.set('');
    this.searched.set(false);
    this.searchMode.set(false);
    this.lastQuery.set('');

    this.catalogService.topRated().subscribe({
      next: (res) => {
        this.results.set((res.results ?? []).slice(0, 20));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No pudimos cargar el ranking ahora.');
        this.loading.set(false);
        this.results.set([]);
      },
    });
  }

  search() {
    const term = this.query.trim();
    if (!term) return;

    this.loading.set(true);
    this.error.set('');
    this.searched.set(true);
    this.searchMode.set(true);
    this.lastQuery.set(term);

    this.catalogService.search(term).subscribe({
      next: (res) => {
        this.results.set(res.results ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No pudimos buscar ahora. Proba de nuevo en un momento.');
        this.loading.set(false);
        this.results.set([]);
      },
    });
  }
}
