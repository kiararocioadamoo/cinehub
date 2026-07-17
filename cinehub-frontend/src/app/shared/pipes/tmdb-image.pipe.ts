import { Pipe, PipeTransform } from '@angular/core';

const IMAGE_BASE = 'https://image.tmdb.org/t/p';

@Pipe({ name: 'tmdbImage', standalone: true })
export class TmdbImagePipe implements PipeTransform {
  transform(path: string | null): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${IMAGE_BASE}/w780${path}`;
  }
}
