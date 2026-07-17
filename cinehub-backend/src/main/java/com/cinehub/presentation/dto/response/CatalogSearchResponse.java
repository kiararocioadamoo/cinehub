package com.cinehub.presentation.dto.response;

import lombok.Data;

import java.util.List;

@Data
public class CatalogSearchResponse {

    private int page;
    private List<CatalogItemResponse> results;
    private int totalPages;
    private int totalResults;

    @Data
    public static class CatalogItemResponse {
        private Long tmdbId;
        private String title;
        private String overview;
        private String posterPath;
        private String backdropPath;
        private String releaseDate;
        private Double voteAverage;
        private String mediaType;
    }
}
