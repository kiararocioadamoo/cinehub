package com.cinehub.infrastructure.external.tmdb;

import com.cinehub.infrastructure.external.tmdb.dto.TmdbMovieDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbSearchResultDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbTvDto;

public interface TmdbClient {

    TmdbSearchResultDto searchMovies(String query, int page);

    TmdbSearchResultDto searchTvShows(String query, int page);

    TmdbSearchResultDto getTopRatedMovies(int page);

    TmdbSearchResultDto getTopRatedTvShows(int page);

    TmdbMovieDto getMovieDetails(Long movieId);

    TmdbTvDto getTvDetails(Long tvId);
}
