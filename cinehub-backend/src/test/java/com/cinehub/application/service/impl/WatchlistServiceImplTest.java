package com.cinehub.application.service.impl;

import com.cinehub.application.mapper.InteractionMapper;
import com.cinehub.application.service.CatalogService;
import com.cinehub.domain.model.MovieSnapshot;
import com.cinehub.domain.model.WatchInteraction;
import com.cinehub.domain.model.enums.MediaType;
import com.cinehub.domain.model.enums.WatchStatus;
import com.cinehub.domain.exception.ResourceNotFoundException;
import com.cinehub.infrastructure.persistence.repository.WatchInteractionRepository;
import com.cinehub.presentation.dto.request.AddToWatchlistRequest;
import com.cinehub.presentation.dto.request.MarkAsWatchedRequest;
import com.cinehub.presentation.dto.response.InteractionResponse;
import com.cinehub.presentation.dto.response.MovieSnapshotResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WatchlistServiceImplTest {

    @Mock
    private WatchInteractionRepository repository;

    @Mock
    private CatalogService catalogService;

    @Mock
    private InteractionMapper mapper;

    @InjectMocks
    private WatchlistServiceImpl service;

    private WatchInteraction interaction;
    private InteractionResponse response;

    @BeforeEach
    void setUp() {
        interaction = new WatchInteraction();
        interaction.setId("id1");
        interaction.setUserId("user1");
        interaction.setTmdbId(550L);
        interaction.setMediaType(MediaType.MOVIE);
        interaction.setStatus(WatchStatus.TO_WATCH);
        interaction.setMovieSnapshot(new MovieSnapshot("Fight Club", "/poster.jpg", 1999));
        interaction.setAddedToListAt(Instant.now());

        response = new InteractionResponse();
        response.setId("id1");
        response.setTmdbId(550L);
        response.setMediaType(MediaType.MOVIE);
        response.setStatus(WatchStatus.TO_WATCH);
        response.setMovieSnapshot(new MovieSnapshotResponse("Fight Club", "/poster.jpg", 1999));
    }

    @Test
    void shouldAddToWatchlist() {
        AddToWatchlistRequest request = new AddToWatchlistRequest();
        request.setMediaType(MediaType.MOVIE);

        when(repository.existsByUserIdAndTmdbIdAndMediaType("user1", 550L, MediaType.MOVIE)).thenReturn(false);
        when(catalogService.getMovieSnapshot(550L, MediaType.MOVIE)).thenReturn(interaction.getMovieSnapshot());
        when(repository.save(any(WatchInteraction.class))).thenReturn(interaction);
        when(mapper.toResponse(any(WatchInteraction.class))).thenReturn(response);

        InteractionResponse result = service.addToWatchlist("user1", 550L, request);

        assertThat(result).isNotNull();
        assertThat(result.getTmdbId()).isEqualTo(550L);
        assertThat(result.getStatus()).isEqualTo(WatchStatus.TO_WATCH);
        verify(repository).save(any(WatchInteraction.class));
    }

    @Test
    void shouldThrowWhenAddingDuplicateToWatchlist() {
        AddToWatchlistRequest request = new AddToWatchlistRequest();
        request.setMediaType(MediaType.MOVIE);

        when(repository.existsByUserIdAndTmdbIdAndMediaType("user1", 550L, MediaType.MOVIE)).thenReturn(true);

        assertThatThrownBy(() -> service.addToWatchlist("user1", 550L, request))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void shouldMarkAsWatched() {
        MarkAsWatchedRequest request = new MarkAsWatchedRequest();
        request.setMediaType(MediaType.MOVIE);
        request.setRating(4.5);
        request.setReview("Excelente pelicula");

        interaction.setStatus(WatchStatus.WATCHED);
        response.setStatus(WatchStatus.WATCHED);
        response.setRating(4.5);

        when(repository.findByUserIdAndTmdbIdAndMediaType("user1", 550L, MediaType.MOVIE))
                .thenReturn(Optional.of(interaction));
        when(repository.save(any(WatchInteraction.class))).thenReturn(interaction);
        when(mapper.toResponse(any(WatchInteraction.class))).thenReturn(response);

        InteractionResponse result = service.markAsWatched("user1", 550L, request);

        assertThat(result.getStatus()).isEqualTo(WatchStatus.WATCHED);
        assertThat(result.getRating()).isEqualTo(4.5);
    }

    @Test
    void shouldCreateNewInteractionWhenMarkingNotExistingAsWatched() {
        MarkAsWatchedRequest request = new MarkAsWatchedRequest();
        request.setMediaType(MediaType.MOVIE);
        request.setRating(4.0);

        when(repository.findByUserIdAndTmdbIdAndMediaType("user1", 550L, MediaType.MOVIE))
                .thenReturn(Optional.empty());
        when(catalogService.getMovieSnapshot(550L, MediaType.MOVIE)).thenReturn(new MovieSnapshot("Test", null, null));
        when(repository.save(any(WatchInteraction.class))).thenReturn(interaction);
        when(mapper.toResponse(any(WatchInteraction.class))).thenReturn(response);

        InteractionResponse result = service.markAsWatched("user1", 550L, request);

        assertThat(result).isNotNull();
        verify(repository).save(any(WatchInteraction.class));
    }

    @Test
    void shouldGetWatchlist() {
        when(repository.findByUserIdAndStatusOrderByUpdatedAtDesc("user1", WatchStatus.TO_WATCH))
                .thenReturn(List.of(interaction));
        when(mapper.toResponse(interaction)).thenReturn(response);

        List<InteractionResponse> result = service.getWatchlist("user1");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getTmdbId()).isEqualTo(550L);
    }

    @Test
    void shouldGetWatched() {
        when(repository.findByUserIdAndStatusOrderByUpdatedAtDesc("user1", WatchStatus.WATCHED))
                .thenReturn(List.of());
        when(mapper.toResponseList(any())).thenReturn(List.of());

        List<InteractionResponse> result = service.getWatched("user1");

        assertThat(result).isEmpty();
    }

    @Test
    void shouldRemoveFromWatchlist() {
        when(repository.findByUserIdAndTmdbIdAndMediaType("user1", 550L, MediaType.MOVIE))
                .thenReturn(Optional.of(interaction));

        service.removeFromWatchlist("user1", 550L);

        verify(repository).delete(interaction);
    }

    @Test
    void shouldThrowWhenRemovingNonExisting() {
        when(repository.findByUserIdAndTmdbIdAndMediaType("user1", 999L, MediaType.MOVIE))
                .thenReturn(Optional.empty());
        when(repository.findByUserIdAndTmdbIdAndMediaType("user1", 999L, MediaType.TV))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.removeFromWatchlist("user1", 999L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
