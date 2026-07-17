import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TmdbImagePipe } from '../../pipes/tmdb-image.pipe';

@Component({
  selector: 'app-movie-card',
  standalone: true,
  imports: [RouterLink, TmdbImagePipe],
  template: `
    <a [routerLink]="['/catalog', tmdbId()]" [queryParams]="{ mediaType: mediaType() }" class="card">
      <div class="poster">
        @if (posterPath()) {
          <img [src]="posterPath() | tmdbImage" [alt]="title()" loading="lazy" />
        } @else {
          <div class="no-poster">Sin poster</div>
        }
      </div>
      <div class="info">
        <h3>{{ title() }}</h3>
        <div class="meta">
          @if (releaseYear()) {
            <span>{{ releaseYear() }}</span>
          }
          @if (voteAverage()) {
            <span class="rating">★ {{ voteAverage()?.toFixed(1) }}</span>
          }
        </div>
      </div>
    </a>
  `,
  styles: `
    .card {
      display: block;
      height: 100%;
      overflow: hidden;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-card);
      color: inherit;
      text-decoration: none;
      transition: transform 0.18s, box-shadow 0.18s, border-color 0.18s;
    }
    .card:hover {
      border-color: rgba(88, 166, 255, 0.48);
      box-shadow: var(--shadow);
      transform: translateY(-4px);
    }
    .poster {
      aspect-ratio: 2 / 3;
      background: var(--bg-elevated);
    }
    .poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .no-poster {
      display: grid;
      height: 100%;
      place-items: center;
      color: var(--text-muted);
      font-size: 0.85rem;
    }
    .info { padding: 0.75rem; }
    h3 {
      margin: 0 0 0.45rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 0.95rem;
      line-height: 1.25;
    }
    .meta {
      display: flex;
      justify-content: space-between;
      gap: 0.5rem;
      color: var(--text-secondary);
      font-size: 0.82rem;
    }
    .rating { color: var(--star); }
  `,
})
export class MovieCardComponent {
  tmdbId = input.required<number>();
  title = input.required<string>();
  posterPath = input<string | null>(null);
  releaseYear = input<string | null>(null);
  voteAverage = input<number | null>(null);
  mediaType = input('MOVIE');
}
