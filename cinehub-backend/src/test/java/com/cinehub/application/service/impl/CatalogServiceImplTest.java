package com.cinehub.application.service.impl;

import com.cinehub.domain.model.MovieSnapshot;
import com.cinehub.domain.model.enums.MediaType;
import com.cinehub.infrastructure.external.tmdb.TmdbClient;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbMovieDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbTvDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CatalogServiceImplTest {

    @Mock
    private TmdbClient tmdbClient;

    @InjectMocks
    private CatalogServiceImpl service;

    @Test
    void shouldGetMovieSnapshot() {
        TmdbMovieDto movieDto = new TmdbMovieDto();
        movieDto.setTitle("Fight Club");
        movieDto.setPosterPath("/poster.jpg");
        movieDto.setReleaseDate("1999-10-15");

        when(tmdbClient.getMovieDetails(550L)).thenReturn(movieDto);

        MovieSnapshot snapshot = service.getMovieSnapshot(550L, MediaType.MOVIE);

        assertThat(snapshot.getTitle()).isEqualTo("Fight Club");
        assertThat(snapshot.getPosterPath()).isEqualTo("/poster.jpg");
        assertThat(snapshot.getReleaseYear()).isEqualTo(1999);
    }

    @Test
    void shouldGetTvSnapshot() {
        TmdbTvDto tvDto = new TmdbTvDto();
        tvDto.setName("Breaking Bad");
        tvDto.setPosterPath("/poster.jpg");
        tvDto.setFirstAirDate("2008-01-20");

        when(tmdbClient.getTvDetails(1396L)).thenReturn(tvDto);

        MovieSnapshot snapshot = service.getMovieSnapshot(1396L, MediaType.TV);

        assertThat(snapshot.getTitle()).isEqualTo("Breaking Bad");
        assertThat(snapshot.getPosterPath()).isEqualTo("/poster.jpg");
        assertThat(snapshot.getReleaseYear()).isEqualTo(2008);
    }

    @Test
    void shouldHandleNullDate() {
        TmdbMovieDto movieDto = new TmdbMovieDto();
        movieDto.setTitle("Unknown");
        movieDto.setReleaseDate(null);

        when(tmdbClient.getMovieDetails(1L)).thenReturn(movieDto);

        MovieSnapshot snapshot = service.getMovieSnapshot(1L, MediaType.MOVIE);

        assertThat(snapshot.getReleaseYear()).isNull();
    }
}
