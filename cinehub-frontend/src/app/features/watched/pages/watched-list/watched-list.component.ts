import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InteractionResponse } from '../../../../core/models/interaction.model';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { StarRatingComponent } from '../../../../shared/components/star-rating/star-rating.component';
import { TmdbImagePipe } from '../../../../shared/pipes/tmdb-image.pipe';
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
  imports: [LoadingSpinnerComponent, TmdbImagePipe, StarRatingComponent, RouterLink],
  template: `
    <section class="list-page">
      <header>
        <div>
          <p>Historial compartido</p>
          <h1>Ya Vistas</h1>
        </div>
        <div class="filters">
          @for (option of filters; track option.value) {
            <button type="button" [class.active]="filter() === option.value" (click)="filter.set(option.value)">
              {{ option.label }}
            </button>
          }
        </div>
      </header>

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
    .filters { display: flex; gap: 0.45rem; flex-wrap: wrap; justify-content: flex-end; }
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
      .filters { justify-content: start; }
      .item { grid-template-columns: 58px 1fr; }
      .poster { width: 58px; }
      .review-head { display: grid; justify-content: start; }
    }
  `,
})
export class WatchedPageComponent implements OnInit {
  private watchlistService = inject(WatchlistService);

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
