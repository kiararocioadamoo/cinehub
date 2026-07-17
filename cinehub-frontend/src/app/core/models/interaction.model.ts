import { MediaType, WatchStatus } from './media.model';

export interface MovieSnapshot {
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
}

export interface InteractionResponse {
  id: string;
  ownerUsername: string;
  ownerDisplayName: string;
  ownerAvatarUrl: string | null;
  tmdbId: number;
  mediaType: MediaType;
  status: WatchStatus;
  movieSnapshot: MovieSnapshot;
  rating: number | null;
  review: string | null;
  watchedAt: string | null;
  addedToListAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AddToWatchlistRequest {
  mediaType: MediaType;
}

export interface MarkAsWatchedRequest {
  mediaType: MediaType;
  rating?: number;
  review?: string;
  watchedAt?: string;
}
