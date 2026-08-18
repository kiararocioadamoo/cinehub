import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogItem } from '../../../../core/models/catalog.model';
import { InteractionResponse } from '../../../../core/models/interaction.model';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { StarRatingComponent } from '../../../../shared/components/star-rating/star-rating.component';
import { TmdbImagePipe } from '../../../../shared/pipes/tmdb-image.pipe';
import { CatalogService } from '../../../catalog/services/catalog.service';
import { WatchlistService } from '../../../watchlist/services/watchlist.service';

type OwnerFilter = 'all' | 'kiara' | 'santi' | 'both';

interface SharedWatchedItem {
  key: string;
  item: InteractionResponse;
  entries: InteractionResponse[];
  owners: string[];
}

@Component({
  selector: 'app-watched-page',
  standalone: true,
  imports: [FormsModule, LoadingSpinnerComponent, TmdbImagePipe, StarRatingComponent, RouterLink],
  template: `
    <section class="list-page">
      <header>
        <div>
          <p>Historial compartido</p>
          <h1>Ya Vistas</h1>
        </div>
        <div class="header-actions">
          <div class="filters">
            @for (option of filters; track option.value) {
              <button type="button" [class.active]="filter() === option.value" (click)="filter.set(option.value)">
                {{ option.label }}
              </button>
            }
          </div>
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

          @if (selectedResult()) {
            <div class="watched-form-inline">
              <div class="selected-preview">
                <span class="selected-title">{{ selectedResult()!.title }}</span>
                <button type="button" class="cancel-selection" (click)="selectedResult.set(null)">Cambiar</button>
              </div>
              <label>Puntuacion</label>
              <app-star-rating [value]="rating()" (rate)="rating.set($event)" />
              <textarea placeholder="Resena opcional" [(ngModel)]="review" name="review" rows="3"></textarea>
              <button
                type="button"
                class="save-watched"
                (click)="markSelectedAsWatched()"
                [disabled]="savingWatched()"
              >
                {{ savingWatched() ? 'Guardando...' : 'Guardar como vista' }}
              </button>
            </div>
          } @else if (searchResults().length > 0) {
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
                  <button type="button" class="select-result" (click)="selectResult(item)">
                    Marcar como vista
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

                <div class="reviews">
                  @for (review of filteredEntries(entry); track review.id) {
                    <div class="review-card">
                      <div class="review-head">
                        <strong>{{ review.ownerDisplayName }}</strong>
                        @if (review.rating) {
                          <app-star-rating [value]="review.rating" [readonly]="true" />
                        }
                      </div>
                      @if (review.review) {
                        <p>{{ review.review }}</p>
                      } @else {
                        <p class="muted">Sin resena escrita.</p>
                      }
                    </div>
                  }
                </div>
              </div>
            </article>
          }
        </div>
      } @else if (!loading()) {
        <div class="empty">No hay peliculas vistas en este filtro.</div>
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
    .filters button {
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
    .select-result {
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
    .select-result:hover { background: var(--accent-hover); }
    .search-empty { margin-top: 0.75rem; color: var(--text-secondary); text-align: center; font-size: 0.9rem; }
    .watched-form-inline {
      display: grid;
      gap: 0.7rem;
      margin-top: 0.85rem;
      padding: 0.85rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: rgba(11, 16, 32, 0.46);
    }
    .selected-preview {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .selected-title { color: var(--text-primary); font-weight: 900; font-size: 1.05rem; }
    .cancel-selection {
      min-height: 30px;
      padding: 0 0.65rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: transparent;
      color: var(--text-secondary);
      cursor: pointer;
      font-weight: 700;
      font-size: 0.8rem;
    }
    .cancel-selection:hover { border-color: var(--accent); color: var(--accent-hover); }
    .watched-form-inline label { color: var(--text-secondary); font-weight: 800; font-size: 0.85rem; }
    textarea {
      width: 100%;
      resize: vertical;
      padding: 0.75rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-input);
      color: var(--text-primary);
      font-family: inherit;
    }
    textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-dim); }
    .save-watched {
      min-height: 40px;
      padding: 0 1rem;
      border: 0;
      border-radius: var(--radius);
      background: var(--accent);
      color: var(--accent-ink);
      cursor: pointer;
      font-weight: 900;
    }
    .save-watched:hover { background: var(--accent-hover); }
    .save-watched:disabled { opacity: 0.65; cursor: not-allowed; }
    .list { display: grid; gap: 0.85rem; }
    .item {
      display: grid;
      grid-template-columns: 76px 1fr;
      gap: 1rem;
      padding: 0.85rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: rgba(23, 32, 51, 0.72);
    }
    .poster {
      display: grid;
      width: 76px;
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
    .item-info { min-width: 0; display: grid; gap: 0.45rem; }
    .title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-primary); font-weight: 900; text-decoration: none; }
    .title:hover { color: var(--accent-hover); }
    .meta { color: var(--text-secondary); font-size: 0.86rem; }
    .reviews { display: grid; gap: 0.55rem; margin-top: 0.25rem; }
    .review-card { padding: 0.75rem; border: 1px solid var(--border); border-radius: var(--radius); background: rgba(11, 16, 32, 0.46); }
    .review-head { display: flex; justify-content: space-between; gap: 0.75rem; align-items: center; }
    .review-head strong { color: var(--accent-hover); }
    .review-card p { margin: 0.45rem 0 0; color: var(--text-secondary); line-height: 1.55; }
    .muted { color: var(--text-muted); }
    .empty { padding: 1.25rem; border: 1px solid var(--border); border-radius: var(--radius); background: rgba(23, 32, 51, 0.72); color: var(--text-secondary); text-align: center; }
    @media (max-width: 700px) {
      header { display: grid; align-items: start; }
      .header-actions { justify-content: start; }
      .item { grid-template-columns: 58px 1fr; }
      .poster { width: 58px; }
      .review-head { display: grid; justify-content: start; }
      .result-item { grid-template-columns: 42px 1fr; }
      .select-result { grid-column: 2; justify-self: start; }
    }
  `,
})
export class WatchedPageComponent implements OnInit {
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
  selectedResult = signal<CatalogItem | null>(null);
  rating = signal(0);
  review = '';
  savingWatched = signal(false);

  ngOnInit() {
    this.watchlistService.getShared('WATCHED').subscribe({
      next: (data) => {
        this.items.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  filteredEntries(entry: SharedWatchedItem) {
    const current = this.filter();
    if (current === 'all' || current === 'both') return entry.entries;
    return entry.entries.filter((item) => item.ownerUsername === current);
  }

  toggleSearch() {
    this.searchMode.set(!this.searchMode());
    if (!this.searchMode()) {
      this.searchQuery = '';
      this.searchResults.set([]);
      this.searched.set(false);
      this.selectedResult.set(null);
      this.rating.set(0);
      this.review = '';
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

  selectResult(item: CatalogItem) {
    this.selectedResult.set(item);
    this.rating.set(0);
    this.review = '';
  }

  markSelectedAsWatched() {
    const item = this.selectedResult();
    if (!item) return;

    this.savingWatched.set(true);
    this.watchlistService
      .markAsWatched(item.tmdbId, {
        mediaType: item.mediaType as any,
        rating: this.rating() || undefined,
        review: this.review.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.savingWatched.set(false);
          this.toggleSearch();
          this.loadWatched();
        },
        error: () => {
          this.savingWatched.set(false);
        },
      });
  }

  private loadWatched() {
    this.loading.set(true);
    this.watchlistService.getShared('WATCHED').subscribe({
      next: (data) => {
        this.items.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  private matchesFilter(entry: SharedWatchedItem) {
    const current = this.filter();
    if (current === 'all') return true;
    if (current === 'both') return entry.owners.length > 1;
    return entry.owners.includes(current);
  }

  private groupByMovie(items: InteractionResponse[]): SharedWatchedItem[] {
    const grouped = new Map<string, SharedWatchedItem>();
    for (const item of items) {
      const key = `${item.mediaType}-${item.tmdbId}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.entries.push(item);
        if (!existing.owners.includes(item.ownerUsername)) {
          existing.owners.push(item.ownerUsername);
        }
      } else {
        grouped.set(key, {
          key,
          item,
          entries: [item],
          owners: [item.ownerUsername],
        });
      }
    }
    return [...grouped.values()];
  }
}
