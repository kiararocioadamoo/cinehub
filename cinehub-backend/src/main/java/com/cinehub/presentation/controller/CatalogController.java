package com.cinehub.presentation.controller;

import com.cinehub.infrastructure.external.tmdb.TmdbClient;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbMovieDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbSearchItemDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbSearchResultDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbTvDto;
import com.cinehub.presentation.dto.response.CatalogSearchResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/catalog")
@RequiredArgsConstructor
public class CatalogController {

    private final TmdbClient tmdbClient;

    @GetMapping("/search")
    public ResponseEntity<CatalogSearchResponse> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "1") int page
    ) {
        TmdbSearchResultDto movieResults = tmdbClient.searchMovies(q, page);
        TmdbSearchResultDto tvResults = tmdbClient.searchTvShows(q, page);

        CatalogSearchResponse response = new CatalogSearchResponse();
        response.setPage(movieResults.getPage());
        response.setTotalPages(Math.max(movieResults.getTotalPages(), tvResults.getTotalPages()));
        response.setTotalResults(movieResults.getTotalResults() + tvResults.getTotalResults());

        List<CatalogSearchResponse.CatalogItemResponse> combined = new java.util.ArrayList<>();

        if (movieResults.getResults() != null) {
            movieResults.getResults().stream()
                    .map(item -> toItem(item, "MOVIE"))
                    .forEach(combined::add);
        }

        if (tvResults.getResults() != null) {
            tvResults.getResults().stream()
                    .map(item -> toItem(item, "TV"))
                    .forEach(combined::add);
        }

        response.setResults(combined);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/top-rated")
    public ResponseEntity<CatalogSearchResponse> topRated(
            @RequestParam(defaultValue = "1") int page
    ) {
        TmdbSearchResultDto movieResults = tmdbClient.getTopRatedMovies(page);
        TmdbSearchResultDto tvResults = tmdbClient.getTopRatedTvShows(page);

        CatalogSearchResponse response = new CatalogSearchResponse();
        response.setPage(movieResults.getPage());
        response.setTotalPages(Math.max(movieResults.getTotalPages(), tvResults.getTotalPages()));
        response.setTotalResults(movieResults.getTotalResults() + tvResults.getTotalResults());

        List<CatalogSearchResponse.CatalogItemResponse> combined = new java.util.ArrayList<>();

        if (movieResults.getResults() != null) {
            movieResults.getResults().stream()
                    .map(item -> toItem(item, "MOVIE"))
                    .forEach(combined::add);
        }

        if (tvResults.getResults() != null) {
            tvResults.getResults().stream()
                    .map(item -> toItem(item, "TV"))
                    .forEach(combined::add);
        }

        combined.sort((a, b) -> Double.compare(
                b.getVoteAverage() != null ? b.getVoteAverage() : 0,
                a.getVoteAverage() != null ? a.getVoteAverage() : 0
        ));

        response.setResults(combined);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{tmdbId}")
    public ResponseEntity<?> getDetail(
            @PathVariable Long tmdbId,
            @RequestParam String mediaType
    ) {
        if ("TV".equalsIgnoreCase(mediaType)) {
            TmdbTvDto tv = tmdbClient.getTvDetails(tmdbId);
            return ResponseEntity.ok(toTvItem(tv));
        } else {
            TmdbMovieDto movie = tmdbClient.getMovieDetails(tmdbId);
            return ResponseEntity.ok(toMovieItem(movie));
        }
    }

    private CatalogSearchResponse.CatalogItemResponse toItem(TmdbSearchItemDto dto, String mediaType) {
        CatalogSearchResponse.CatalogItemResponse item = new CatalogSearchResponse.CatalogItemResponse();
        item.setTmdbId(dto.getId());
        item.setTitle("TV".equals(mediaType) ? dto.getName() : dto.getTitle());
        item.setOverview(dto.getOverview());
        item.setPosterPath(dto.getPosterPath());
        item.setBackdropPath(dto.getBackdropPath());
        item.setReleaseDate("TV".equals(mediaType) ? dto.getFirstAirDate() : dto.getReleaseDate());
        item.setVoteAverage(dto.getVoteAverage());
        item.setMediaType(mediaType);
        return item;
    }

    private CatalogSearchResponse.CatalogItemResponse toMovieItem(TmdbMovieDto dto) {
        CatalogSearchResponse.CatalogItemResponse item = new CatalogSearchResponse.CatalogItemResponse();
        item.setTmdbId(dto.getId());
        item.setTitle(dto.getTitle());
        item.setOverview(dto.getOverview());
        item.setPosterPath(dto.getPosterPath());
        item.setBackdropPath(dto.getBackdropPath());
        item.setReleaseDate(dto.getReleaseDate());
        item.setVoteAverage(dto.getVoteAverage());
        item.setMediaType("MOVIE");
        return item;
    }

    private CatalogSearchResponse.CatalogItemResponse toTvItem(TmdbTvDto dto) {
        CatalogSearchResponse.CatalogItemResponse item = new CatalogSearchResponse.CatalogItemResponse();
        item.setTmdbId(dto.getId());
        item.setTitle(dto.getName());
        item.setOverview(dto.getOverview());
        item.setPosterPath(dto.getPosterPath());
        item.setBackdropPath(dto.getBackdropPath());
        item.setReleaseDate(dto.getFirstAirDate());
        item.setVoteAverage(dto.getVoteAverage());
        item.setMediaType("TV");
        return item;
    }
}
