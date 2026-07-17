import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CatalogSearchResponse, CatalogItem } from '../../../core/models/catalog.model';

const API_URL = '/api/v1/catalog';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private http = inject(HttpClient);

  search(query: string, page = 1): Observable<CatalogSearchResponse> {
    const params = new HttpParams().set('q', query).set('page', page.toString());
    return this.http.get<CatalogSearchResponse>(`${API_URL}/search`, { params });
  }

  topRated(page = 1): Observable<CatalogSearchResponse> {
    const params = new HttpParams().set('page', page.toString());
    return this.http.get<CatalogSearchResponse>(`${API_URL}/top-rated`, { params });
  }

  getDetail(tmdbId: number, mediaType: string): Observable<CatalogItem> {
    const params = new HttpParams().set('mediaType', mediaType);
    return this.http.get<CatalogItem>(`${API_URL}/${tmdbId}`, { params });
  }
}
