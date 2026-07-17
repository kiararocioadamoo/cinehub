package com.cinehub.application.service;

import com.cinehub.domain.model.MovieSnapshot;
import com.cinehub.domain.model.enums.MediaType;

public interface CatalogService {

    MovieSnapshot getMovieSnapshot(Long tmdbId, MediaType mediaType);
}
