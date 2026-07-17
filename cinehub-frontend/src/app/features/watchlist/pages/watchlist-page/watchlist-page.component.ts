import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { InteractionResponse } from '../../../../core/models/interaction.model';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { TmdbImagePipe } from '../../../../shared/pipes/tmdb-image.pipe';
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
  imports: [LoadingSpinnerComponent, TmdbImagePipe, RouterLink],
  template: `
    <section class="list-page">
      <header>
        <div>
          <p>Lista compartida</p>
          <h1>Por Ver</h1>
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
    </section>
  `,
  styles: `
    .list-page { width: min(980px, calc(100% - 2rem)); margin: 0 auto; padding: clamp(1.5rem, 5vw, 3rem) 0; }
    header { display: flex; justify-content: space-between; gap: 1rem; align-items: end; margin-bottom: 1.5rem; }
    header p { margin: 0 0 0.35rem; color: var(--accent); font-size: 0.8rem; font-weight: 900; text-transform: uppercase; }
    h1 { margin: 0; font-size: clamp(2rem, 5vw, 3rem); }
    .filters { display: flex; gap: 0.45rem; flex-wrap: wrap; justify-content: flex-end; }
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
      .filters { justify-content: start; }
      .item { grid-template-columns: 56px 1fr; }
      .remove { grid-column: 2; justify-self: start; }
    }
  `,
})
export class WatchlistPageComponent implements OnInit {
  protected authService = inject(AuthService);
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

  ownerLabel(entry: SharedItem) {
    return entry.owners.length > 1 ? 'Elegida por ambos' : `Elegida por ${entry.ownerNames[0]}`;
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
