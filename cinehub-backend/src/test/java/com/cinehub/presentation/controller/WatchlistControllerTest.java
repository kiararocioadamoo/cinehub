package com.cinehub.presentation.controller;

import com.cinehub.application.service.WatchlistService;
import com.cinehub.config.JwtService;
import com.cinehub.domain.model.enums.WatchStatus;
import com.cinehub.presentation.dto.response.InteractionResponse;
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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
class WatchlistControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @MockitoBean
    private WatchlistService watchlistService;

    @MockitoBean
    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    @WithMockUser
    void shouldAddToWatchlist() throws Exception {
        InteractionResponse response = new InteractionResponse();
        response.setId("id1");
        response.setTmdbId(550L);
        response.setStatus(WatchStatus.TO_WATCH);

        when(watchlistService.addToWatchlist(any(), eq(550L), any())).thenReturn(response);

        mockMvc.perform(post("/api/v1/watchlist/550")
                        .contentType("application/json")
                        .content("{\"mediaType\":\"MOVIE\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tmdbId").value(550))
                .andExpect(jsonPath("$.status").value("TO_WATCH"));
    }

    @Test
    @WithMockUser
    void shouldMarkAsWatched() throws Exception {
        InteractionResponse response = new InteractionResponse();
        response.setId("id1");
        response.setTmdbId(550L);
        response.setStatus(WatchStatus.WATCHED);
        response.setRating(4.5);

        when(watchlistService.markAsWatched(any(), eq(550L), any())).thenReturn(response);

        mockMvc.perform(put("/api/v1/watchlist/550/watched")
                        .contentType("application/json")
                        .content("{\"mediaType\":\"MOVIE\",\"rating\":4.5,\"review\":\"Excelente\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WATCHED"))
                .andExpect(jsonPath("$.rating").value(4.5));
    }

    @Test
    @WithMockUser
    void shouldGetWatchlist() throws Exception {
        InteractionResponse item = new InteractionResponse();
        item.setTmdbId(550L);
        item.setStatus(WatchStatus.TO_WATCH);

        when(watchlistService.getWatchlist(any())).thenReturn(List.of(item));

        mockMvc.perform(get("/api/v1/watchlist"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].tmdbId").value(550));
    }

    @Test
    @WithMockUser
    void shouldGetWatched() throws Exception {
        when(watchlistService.getWatched(any())).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/watchlist/watched"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    @WithMockUser
    void shouldRemoveFromWatchlist() throws Exception {
        mockMvc.perform(delete("/api/v1/watchlist/550"))
                .andExpect(status().isNoContent());
    }
}
