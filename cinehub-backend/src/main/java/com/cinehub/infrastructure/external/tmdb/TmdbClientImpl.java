package com.cinehub.infrastructure.external.tmdb;

import com.cinehub.domain.exception.ExternalApiException;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbMovieDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbSearchResultDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbTvDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Slf4j
@Component
@RequiredArgsConstructor
public class TmdbClientImpl implements TmdbClient {

    private final RestClient tmdbRestClient;

    @Value("${tmdb.api-key}")
    private String apiKey;

    @Override
    @Cacheable(value = "tmdbSearch", key = "'movie:' + #query + ':' + #page")
    public TmdbSearchResultDto searchMovies(String query, int page) {
        try {
            return tmdbRestClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/search/movie")
                            .queryParam("api_key", apiKey)
                            .queryParam("query", query)
                            .queryParam("page", page)
                            .build())
                    .retrieve()
                    .body(TmdbSearchResultDto.class);
        } catch (Exception e) {
            log.error("Failed to search movies from TMDB: {}", e.getMessage());
            throw new ExternalApiException("Failed to search movies from TMDB", e);
        }
    }

    @Override
    @Cacheable(value = "tmdbSearch", key = "'tv:' + #query + ':' + #page")
    public TmdbSearchResultDto searchTvShows(String query, int page) {
        try {
            return tmdbRestClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/search/tv")
                            .queryParam("api_key", apiKey)
                            .queryParam("query", query)
                            .queryParam("page", page)
                            .build())
                    .retrieve()
                    .body(TmdbSearchResultDto.class);
        } catch (Exception e) {
            log.error("Failed to search TV shows from TMDB: {}", e.getMessage());
            throw new ExternalApiException("Failed to search TV shows from TMDB", e);
        }
    }

    @Override
    @Cacheable(value = "tmdbRanking", key = "'movie:top:' + #page")
    public TmdbSearchResultDto getTopRatedMovies(int page) {
        try {
            return tmdbRestClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/movie/top_rated")
                            .queryParam("api_key", apiKey)
                            .queryParam("page", page)
                            .build())
                    .retrieve()
                    .body(TmdbSearchResultDto.class);
        } catch (Exception e) {
            log.error("Failed to get top rated movies from TMDB: {}", e.getMessage());
            throw new ExternalApiException("Failed to get top rated movies from TMDB", e);
        }
    }

    @Override
    @Cacheable(value = "tmdbRanking", key = "'tv:top:' + #page")
    public TmdbSearchResultDto getTopRatedTvShows(int page) {
        try {
            return tmdbRestClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/tv/top_rated")
                            .queryParam("api_key", apiKey)
                            .queryParam("page", page)
                            .build())
                    .retrieve()
                    .body(TmdbSearchResultDto.class);
        } catch (Exception e) {
            log.error("Failed to get top rated TV shows from TMDB: {}", e.getMessage());
            throw new ExternalApiException("Failed to get top rated TV shows from TMDB", e);
        }
    }

    @Override
    @Cacheable(value = "tmdbMovie", key = "#movieId")
    public TmdbMovieDto getMovieDetails(Long movieId) {
        try {
            return tmdbRestClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/movie/{id}")
                            .queryParam("api_key", apiKey)
                            .build(movieId))
                    .retrieve()
                    .body(TmdbMovieDto.class);
        } catch (Exception e) {
            log.error("Failed to get movie details from TMDB: {}", e.getMessage());
            throw new ExternalApiException("Failed to get movie details from TMDB", e);
        }
    }

    @Override
    @Cacheable(value = "tmdbTv", key = "#tvId")
    public TmdbTvDto getTvDetails(Long tvId) {
        try {
            return tmdbRestClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/tv/{id}")
                            .queryParam("api_key", apiKey)
                            .build(tvId))
                    .retrieve()
                    .body(TmdbTvDto.class);
        } catch (Exception e) {
            log.error("Failed to get TV details from TMDB: {}", e.getMessage());
            throw new ExternalApiException("Failed to get TV details from TMDB", e);
        }
    }
}
