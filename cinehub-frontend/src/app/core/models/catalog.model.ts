export interface CatalogSearchResponse {
  page: number;
  results: CatalogItem[];
  totalPages: number;
  totalResults: number;
}

export interface CatalogItem {
  tmdbId: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  voteAverage: number | null;
  mediaType: string;
}
