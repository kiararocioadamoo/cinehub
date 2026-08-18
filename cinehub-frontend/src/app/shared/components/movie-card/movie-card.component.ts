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
        @if (voteAverage()) {
          <span class="rating-chip">★ {{ voteAverage()?.toFixed(1) }}</span>
        }
      </div>
      <div class="perforation"></div>
      <div class="info">
        <h3>{{ title() }}</h3>
        @if (releaseYear()) {
          <span class="year">{{ releaseYear() }}</span>
        }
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
    .card:hover, .card:focus-visible {
      border-color: rgba(242, 169, 59, 0.5);
      box-shadow: var(--shadow);
      transform: translateY(-4px);
    }
    .poster {
      position: relative;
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
      font-family: var(--font-mono);
      font-size: 0.8rem;
    }
    .rating-chip {
      position: absolute;
      right: 0.5rem;
      bottom: 0.5rem;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      background: rgba(10, 14, 20, 0.65);
      color: var(--star);
      padding: 0.18rem 0.45rem;
      border-radius: 4px;
      border: 1px solid rgba(242, 169, 59, 0.35);
    }
    .perforation {
      position: relative;
      height: 0;
      border-top: 1.5px dashed var(--border);
    }
    .perforation::before, .perforation::after {
      content: '';
      position: absolute;
      top: 50%;
      width: 12px;
      height: 12px;
      background: var(--bg-primary);
      border-radius: 50%;
      transform: translateY(-50%);
    }
    .perforation::before { left: -6px; }
    .perforation::after { right: -6px; }
    .info { padding: 0.75rem; overflow: hidden; }
    h3 {
      margin: 0 0 0.35rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-family: var(--font-display);
      font-size: 1.1rem;
      letter-spacing: 0.02em;
      line-height: 1.1;
    }
    .year {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--text-secondary);
    }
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
