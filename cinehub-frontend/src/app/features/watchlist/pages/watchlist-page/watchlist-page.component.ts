import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { CatalogItem } from '../../../../core/models/catalog.model';
import { InteractionResponse } from '../../../../core/models/interaction.model';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { RouletteComponent, RouletteCandidate } from '../../../../shared/components/roulette/roulette.component';
import { TmdbImagePipe } from '../../../../shared/pipes/tmdb-image.pipe';
import { CatalogService } from '../../../catalog/services/catalog.service';
import { WatchlistService } from '../../services/watchlist.service';

type OwnerFilter = 'all' | 'kiara' | 'santi' | 'both';

interface SharedItem {
  key: string;
  item: InteractionResponse;
  owners: string[];
  ownerNames: string[];
}

@Component({
  selector: 'app-watchlist-page',
  standalone: true,
  imports: [FormsModule, LoadingSpinnerComponent, RouletteComponent, TmdbImagePipe, RouterLink],
  template: `
    <section class="list-page">
      <header>
        <div>
          <p>Lista compartida</p>
          <h1>Por Ver</h1>
        </div>
        <div class="header-actions">
          <div class="filters">
            @for (option of filters; track option.value) {
              <button type="button" [class.active]="filter() === option.value" (click)="filter.set(option.value)">
                {{ option.label }}
              </button>
            }
          </div>
          <button
            type="button"
            class="roulette-btn"
            [disabled]="groupedItems().length === 0"
            (click)="rouletteOpen.set(true)"
          >
            Ruleta
          </button>
          <button type="button" class="add-btn" (click)="toggleSearch()">
            {{ searchMode() ? 'Cancelar' : '+ Agregar' }}
          </button>
        </div>
      </header>

      @if (searchMode()) {
        <div class="search-panel">
          <form class="search-bar" (ngSubmit)="search()">
            <input
              type="search"
              placeholder="Buscar pelicula o serie..."
              [(ngModel)]="searchQuery"
              name="searchQuery"
              autocomplete="off"
              autofocus
            />
            <button type="submit" [disabled]="searching() || !searchQuery.trim()">
              {{ searching() ? 'Buscando...' : 'Buscar' }}
            </button>
          </form>

          @if (searchResults().length > 0) {
            <div class="search-results">
              @for (item of searchResults(); track item.tmdbId + '-' + item.mediaType) {
                <article class="result-item">
                  <div class="result-poster">
                    @if (item.posterPath) {
                      <img [src]="item.posterPath | tmdbImage" [alt]="item.title" />
                    } @else {
                      <span>Sin poster</span>
                    }
                  </div>
                  <div class="result-info">
                    <span class="result-title">{{ item.title }}</span>
                    <span class="result-meta">
                      {{ item.releaseDate?.substring(0, 4) || '?' }} - {{ item.mediaType === 'TV' ? 'Serie' : 'Pelicula' }}
                    </span>
                  </div>
                  <button
                    type="button"
                    class="add-result"
                    [disabled]="addingId() === item.tmdbId"
                    (click)="addToList(item)"
                  >
                    {{ addingId() === item.tmdbId ? 'Agregando...' : 'Agregar a mi lista' }}
                  </button>
                </article>
              }
            </div>
          } @else if (searched() && !searching()) {
            <p class="search-empty">No se encontraron resultados.</p>
          }
        </div>
      }

      @if (loading()) {
        <app-loading-spinner />
      }

      @if (visibleItems().length > 0) {
        <div class="list">
          @for (entry of visibleItems(); track entry.key) {
            <article class="item">
              <a [routerLink]="['/catalog', entry.item.tmdbId]" [queryParams]="{ mediaType: entry.item.mediaType }" class="poster">
                @if (entry.item.movieSnapshot.posterPath) {
                  <img [src]="entry.item.movieSnapshot.posterPath | tmdbImage" [alt]="entry.item.movieSnapshot.title" />
                } @else {
                  <span>Sin poster</span>
                }
              </a>
              <div class="item-info">
                <a [routerLink]="['/catalog', entry.item.tmdbId]" [queryParams]="{ mediaType: entry.item.mediaType }" class="title">
                  {{ entry.item.movieSnapshot.title }}
                </a>
                <span class="meta">{{ entry.item.movieSnapshot.releaseYear || 'Sin anio' }} - {{ entry.item.mediaType === 'TV' ? 'Serie' : 'Pelicula' }}</span>
                <span class="owners">{{ ownerLabel(entry) }}</span>
              </div>
              @if (entry.owners.includes(authService.username())) {
                <button class="remove" (click)="remove(entry.item.tmdbId)">Quitar de mi lista</button>
              }
            </article>
          }
        </div>
      } @else if (!loading()) {
        <div class="empty">No hay peliculas en este filtro.</div>
      }

      @if (rouletteOpen()) {
        <app-roulette
          [candidates]="rouletteCandidates()"
          (close)="rouletteOpen.set(false)"
          (markWatched)="onRouletteWatched($event)"
        />
      }
    </section>
  `,
  styles: `
    .list-page { width: min(980px, calc(100% - 2rem)); margin: 0 auto; padding: clamp(1.5rem, 5vw, 3rem) 0; }
    header { display: flex; justify-content: space-between; gap: 1rem; align-items: end; margin-bottom: 1.5rem; }
    header p { margin: 0 0 0.35rem; color: var(--accent); font-size: 0.8rem; font-weight: 900; text-transform: uppercase; }
    h1 { margin: 0; font-size: clamp(2rem, 5vw, 3rem); }
    .header-actions { display: flex; gap: 0.55rem; align-items: end; flex-wrap: wrap; justify-content: flex-end; }
    .filters { display: flex; gap: 0.45rem; flex-wrap: wrap; }
    .filters button, .remove {
      min-height: 36px;
      padding: 0 0.8rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: rgba(23, 32, 51, 0.72);
      color: var(--text-secondary);
      cursor: pointer;
      font-weight: 800;
    }
    .filters button.active { border-color: var(--accent); background: var(--accent-dim); color: var(--accent-hover); }
    .add-btn {
      min-height: 36px;
      padding: 0 0.9rem;
      border: 0;
      border-radius: var(--radius);
      background: var(--accent);
      color: var(--accent-ink);
      cursor: pointer;
      font-weight: 900;
    }
    .add-btn:hover { background: var(--accent-hover); }
    .roulette-btn {
      min-height: 36px;
      padding: 0 0.9rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: var(--accent-dim);
      color: var(--accent-hover);
      cursor: pointer;
      font-weight: 900;
    }
    .roulette-btn:hover:not(:disabled) { background: rgba(242, 169, 59, 0.28); }
    .roulette-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .search-panel {
      margin-bottom: 1.5rem;
      padding: 1rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: rgba(23, 32, 51, 0.72);
    }
    .search-bar {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 0.5rem;
    }
    .search-bar input {
      width: 100%;
      padding: 0.7rem 0.85rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-input);
      color: var(--text-primary);
      font-size: 1rem;
    }
    .search-bar input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-dim); }
    .search-bar button {
      min-height: 40px;
      padding: 0 0.85rem;
      border: 0;
      border-radius: var(--radius);
      background: var(--accent);
      color: var(--accent-ink);
      cursor: pointer;
      font-weight: 900;
    }
    .search-bar button:hover { background: var(--accent-hover); }
    .search-bar button:disabled { opacity: 0.65; cursor: not-allowed; }
    .search-results { display: grid; gap: 0.6rem; margin-top: 0.85rem; max-height: 400px; overflow-y: auto; }
    .result-item {
      display: grid;
      grid-template-columns: 48px 1fr auto;
      gap: 0.75rem;
      align-items: center;
      padding: 0.55rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: rgba(11, 16, 32, 0.46);
    }
    .result-poster {
      width: 48px;
      aspect-ratio: 2 / 3;
      overflow: hidden;
      border-radius: 4px;
      background: var(--bg-elevated);
      color: var(--text-muted);
      font-size: 0.65rem;
    }
    .result-poster img { width: 100%; height: 100%; object-fit: cover; }
    .result-info { min-width: 0; display: grid; gap: 0.15rem; }
    .result-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-primary); font-weight: 800; }
    .result-meta { color: var(--text-secondary); font-size: 0.82rem; }
    .add-result {
      min-height: 34px;
      padding: 0 0.7rem;
      border: 0;
      border-radius: var(--radius);
      background: var(--accent);
      color: var(--accent-ink);
      cursor: pointer;
      font-weight: 800;
      font-size: 0.82rem;
      white-space: nowrap;
    }
    .add-result:hover { background: var(--accent-hover); }
    .add-result:disabled { opacity: 0.65; cursor: not-allowed; }
    .search-empty { margin-top: 0.75rem; color: var(--text-secondary); text-align: center; font-size: 0.9rem; }
    .list { display: grid; gap: 0.85rem; }
    .item {
      display: grid;
      grid-template-columns: 64px 1fr auto;
      gap: 1rem;
      align-items: center;
      padding: 0.75rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: rgba(23, 32, 51, 0.72);
    }
    .poster {
      display: grid;
      width: 64px;
      aspect-ratio: 2 / 3;
      place-items: center;
      overflow: hidden;
      border-radius: 6px;
      background: var(--bg-elevated);
      color: var(--text-muted);
      font-size: 0.72rem;
      text-decoration: none;
    }
    .poster img { width: 100%; height: 100%; object-fit: cover; }
    .item-info { min-width: 0; display: grid; gap: 0.25rem; }
    .title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-primary); font-weight: 900; text-decoration: none; }
    .title:hover { color: var(--accent-hover); }
    .meta { color: var(--text-secondary); font-size: 0.86rem; }
    .owners { width: fit-content; padding: 0.22rem 0.5rem; border-radius: 999px; background: var(--accent-dim); color: var(--accent-hover); font-size: 0.78rem; font-weight: 900; }
    .remove:hover { border-color: var(--danger); color: var(--danger); }
    .empty { padding: 1.25rem; border: 1px solid var(--border); border-radius: var(--radius); background: rgba(23, 32, 51, 0.72); color: var(--text-secondary); text-align: center; }
    @media (max-width: 700px) {
      header { display: grid; align-items: start; }
      .header-actions { justify-content: start; }
      .item { grid-template-columns: 56px 1fr; }
      .remove { grid-column: 2; justify-self: start; }
      .result-item { grid-template-columns: 42px 1fr; }
      .add-result { grid-column: 2; justify-self: start; }
    }
  `,
})
export class WatchlistPageComponent implements OnInit {
  protected authService = inject(AuthService);
  private watchlistService = inject(WatchlistService);
  private catalogService = inject(CatalogService);

  filters: { value: OwnerFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'kiara', label: 'Kiara' },
    { value: 'santi', label: 'Santi' },
    { value: 'both', label: 'Ambos' },
  ];

  items = signal<InteractionResponse[]>([]);
  loading = signal(true);
  filter = signal<OwnerFilter>('all');
  groupedItems = computed(() => this.groupByMovie(this.items()));
  visibleItems = computed(() => this.groupedItems().filter((entry) => this.matchesFilter(entry)));

  searchMode = signal(false);
  searchQuery = '';
  searchResults = signal<CatalogItem[]>([]);
  searching = signal(false);
  searched = signal(false);
  addingId = signal<number | null>(null);

  rouletteOpen = signal(false);
  rouletteCandidates = computed<RouletteCandidate[]>(() =>
    this.groupedItems().map((entry) => ({
      tmdbId: entry.item.tmdbId,
      mediaType: entry.item.mediaType,
      title: entry.item.movieSnapshot.title,
      posterPath: entry.item.movieSnapshot.posterPath,
      releaseYear: entry.item.movieSnapshot.releaseYear,
    })),
  );

  ngOnInit() {
    this.loadShared();
  }

  loadShared() {
    this.loading.set(true);
    this.watchlistService.getShared('TO_WATCH').subscribe({
      next: (data) => {
        this.items.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  remove(tmdbId: number) {
    this.watchlistService.removeFromWatchlist(tmdbId).subscribe({
      next: () => this.loadShared(),
    });
  }

  toggleSearch() {
    this.searchMode.set(!this.searchMode());
    if (!this.searchMode()) {
      this.searchQuery = '';
      this.searchResults.set([]);
      this.searched.set(false);
    }
  }

  search() {
    const term = this.searchQuery.trim();
    if (!term) return;

    this.searching.set(true);
    this.searched.set(true);

    this.catalogService.search(term).subscribe({
      next: (res) => {
        this.searchResults.set(res.results ?? []);
        this.searching.set(false);
      },
      error: () => {
        this.searchResults.set([]);
        this.searching.set(false);
      },
    });
  }

  addToList(item: CatalogItem) {
    this.addingId.set(item.tmdbId);
    this.watchlistService.addToWatchlist(item.tmdbId, { mediaType: item.mediaType as any }).subscribe({
      next: () => {
        this.addingId.set(null);
        this.toggleSearch();
        this.loadShared();
      },
      error: () => {
        this.addingId.set(null);
      },
    });
  }

  ownerLabel(entry: SharedItem) {
    return entry.owners.length > 1 ? 'Elegida por ambos' : `Elegida por ${entry.ownerNames[0]}`;
  }

  onRouletteWatched(candidate: RouletteCandidate) {
    this.watchlistService.markAsWatched(candidate.tmdbId, { mediaType: candidate.mediaType }).subscribe({
      next: () => {
        this.rouletteOpen.set(false);
        this.loadShared();
      },
    });
  }

  private matchesFilter(entry: SharedItem) {
    const current = this.filter();
    if (current === 'all') return true;
    if (current === 'both') return entry.owners.length > 1;
    return entry.owners.includes(current);
  }

  private groupByMovie(items: InteractionResponse[]): SharedItem[] {
    const grouped = new Map<string, SharedItem>();
    for (const item of items) {
      const key = `${item.mediaType}-${item.tmdbId}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.owners.push(item.ownerUsername);
        existing.ownerNames.push(item.ownerDisplayName);
      } else {
        grouped.set(key, {
          key,
          item,
          owners: [item.ownerUsername],
          ownerNames: [item.ownerDisplayName],
        });
      }
    }
    return [...grouped.values()];
  }
}
