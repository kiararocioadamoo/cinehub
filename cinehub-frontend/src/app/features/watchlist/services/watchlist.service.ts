import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  InteractionResponse,
  AddToWatchlistRequest,
  MarkAsWatchedRequest,
} from '../../../core/models/interaction.model';

const API_URL = '/api/v1/watchlist';

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private http = inject(HttpClient);

  getWatchlist(): Observable<InteractionResponse[]> {
    return this.http.get<InteractionResponse[]>(API_URL);
  }

  getWatched(): Observable<InteractionResponse[]> {
    return this.http.get<InteractionResponse[]>(`${API_URL}/watched`);
  }

  getShared(status: 'TO_WATCH' | 'WATCHED'): Observable<InteractionResponse[]> {
    return this.http.get<InteractionResponse[]>(`${API_URL}/shared`, { params: { status } });
  }

  addToWatchlist(tmdbId: number, request: AddToWatchlistRequest): Observable<InteractionResponse> {
    return this.http.post<InteractionResponse>(`${API_URL}/${tmdbId}`, request);
  }

  markAsWatched(tmdbId: number, request: MarkAsWatchedRequest): Observable<InteractionResponse> {
    return this.http.put<InteractionResponse>(`${API_URL}/${tmdbId}/watched`, request);
  }

  removeFromWatchlist(tmdbId: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/${tmdbId}`);
  }
}
