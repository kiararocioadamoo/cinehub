package com.cinehub.application.service.impl;

import com.cinehub.application.service.CatalogService;
import com.cinehub.domain.model.MovieSnapshot;
import com.cinehub.domain.model.enums.MediaType;
import com.cinehub.infrastructure.external.tmdb.TmdbClient;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbMovieDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbTvDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class CatalogServiceImpl implements CatalogService {

    private final TmdbClient tmdbClient;

    @Override
    public MovieSnapshot getMovieSnapshot(Long tmdbId, MediaType mediaType) {
        if (mediaType == MediaType.TV) {
            TmdbTvDto tv = tmdbClient.getTvDetails(tmdbId);
            return new MovieSnapshot(
                    tv.getName(),
                    tv.getPosterPath(),
                    extractYear(tv.getFirstAirDate())
            );
        } else {
            TmdbMovieDto movie = tmdbClient.getMovieDetails(tmdbId);
            return new MovieSnapshot(
                    movie.getTitle(),
                    movie.getPosterPath(),
                    extractYear(movie.getReleaseDate())
            );
        }
    }

    private Integer extractYear(String date) {
        if (date == null || date.isBlank()) return null;
        try {
            return LocalDate.parse(date).getYear();
        } catch (Exception e) {
            return null;
        }
    }
}
