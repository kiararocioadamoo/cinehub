package com.cinehub.presentation.controller;

import com.cinehub.infrastructure.external.tmdb.TmdbClient;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbMovieDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbSearchItemDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbSearchResultDto;
import com.cinehub.infrastructure.external.tmdb.dto.TmdbTvDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
class CatalogControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @MockitoBean
    private TmdbClient tmdbClient;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    @WithMockUser
    void shouldSearchMoviesAndTv() throws Exception {
        TmdbSearchItemDto movieItem = new TmdbSearchItemDto();
        movieItem.setId(550L);
        movieItem.setTitle("Fight Club");
        movieItem.setPosterPath("/poster.jpg");

        TmdbSearchResultDto movieResults = new TmdbSearchResultDto();
        movieResults.setPage(1);
        movieResults.setTotalPages(1);
        movieResults.setTotalResults(1);
        movieResults.setResults(List.of(movieItem));

        TmdbSearchResultDto emptyTvResults = new TmdbSearchResultDto();
        emptyTvResults.setPage(1);
        emptyTvResults.setTotalPages(0);
        emptyTvResults.setTotalResults(0);
        emptyTvResults.setResults(List.of());

        when(tmdbClient.searchMovies("fight club", 1)).thenReturn(movieResults);
        when(tmdbClient.searchTvShows("fight club", 1)).thenReturn(emptyTvResults);

        mockMvc.perform(get("/api/v1/catalog/search").param("q", "fight club"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.results[0].tmdbId").value(550))
                .andExpect(jsonPath("$.results[0].title").value("Fight Club"))
                .andExpect(jsonPath("$.results[0].mediaType").value("MOVIE"));
    }

    @Test
    @WithMockUser
    void shouldGetMovieDetail() throws Exception {
        TmdbMovieDto movie = new TmdbMovieDto();
        movie.setId(550L);
        movie.setTitle("Fight Club");

        when(tmdbClient.getMovieDetails(550L)).thenReturn(movie);

        mockMvc.perform(get("/api/v1/catalog/550").param("mediaType", "MOVIE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Fight Club"));
    }

    @Test
    @WithMockUser
    void shouldGetTvDetail() throws Exception {
        TmdbTvDto tv = new TmdbTvDto();
        tv.setId(1396L);
        tv.setName("Breaking Bad");

        when(tmdbClient.getTvDetails(1396L)).thenReturn(tv);

        mockMvc.perform(get("/api/v1/catalog/1396").param("mediaType", "TV"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Breaking Bad"));
    }

    @Test
    void shouldReturn401WhenNotAuthenticated() throws Exception {
        mockMvc.perform(get("/api/v1/catalog/search").param("q", "test"))
                .andExpect(status().isUnauthorized());
    }
}
