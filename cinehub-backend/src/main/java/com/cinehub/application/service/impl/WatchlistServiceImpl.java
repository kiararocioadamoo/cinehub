package com.cinehub.application.service.impl;

import com.cinehub.application.mapper.InteractionMapper;
import com.cinehub.application.service.CatalogService;
import com.cinehub.application.service.WatchlistService;
import com.cinehub.domain.exception.ResourceNotFoundException;
import com.cinehub.domain.model.MovieSnapshot;
import com.cinehub.domain.model.User;
import com.cinehub.domain.model.WatchInteraction;
import com.cinehub.domain.model.enums.MediaType;
import com.cinehub.domain.model.enums.WatchStatus;
import com.cinehub.infrastructure.persistence.repository.UserRepository;
import com.cinehub.infrastructure.persistence.repository.WatchInteractionRepository;
import com.cinehub.presentation.dto.request.AddToWatchlistRequest;
import com.cinehub.presentation.dto.request.MarkAsWatchedRequest;
import com.cinehub.presentation.dto.response.InteractionResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WatchlistServiceImpl implements WatchlistService {

    private final WatchInteractionRepository repository;
    private final UserRepository userRepository;
    private final CatalogService catalogService;
    private final InteractionMapper mapper;

    @Override
    public InteractionResponse addToWatchlist(String userId, Long tmdbId, AddToWatchlistRequest request) {
        if (repository.existsByUserIdAndTmdbIdAndMediaType(userId, tmdbId, request.getMediaType())) {
            throw new ResourceNotFoundException("Interaction", "tmdbId", tmdbId.toString());
        }

        MovieSnapshot snapshot = catalogService.getMovieSnapshot(tmdbId, request.getMediaType());

        WatchInteraction interaction = new WatchInteraction();
        interaction.setUserId(userId);
        interaction.setTmdbId(tmdbId);
        interaction.setMediaType(request.getMediaType());
        interaction.setStatus(WatchStatus.TO_WATCH);
        interaction.setMovieSnapshot(snapshot);
        interaction.setAddedToListAt(Instant.now());

        repository.save(interaction);

        return mapper.toResponse(interaction);
    }

    @Override
    public InteractionResponse markAsWatched(String userId, Long tmdbId, MarkAsWatchedRequest request) {
        WatchInteraction interaction = repository
                .findByUserIdAndTmdbIdAndMediaType(userId, tmdbId, request.getMediaType())
                .orElseGet(() -> buildNewInteraction(userId, tmdbId, request.getMediaType()));

        interaction.setStatus(WatchStatus.WATCHED);
        interaction.setRating(request.getRating());
        interaction.setReview(request.getReview());
        interaction.setWatchedAt(
                request.getWatchedAt() != null ? request.getWatchedAt() : Instant.now()
        );

        repository.save(interaction);

        return mapper.toResponse(interaction);
    }

    @Override
    public List<InteractionResponse> getWatchlist(String userId) {
        return repository.findByUserIdAndStatusOrderByUpdatedAtDesc(userId, WatchStatus.TO_WATCH)
                .stream()
                .map(this::toResponseWithOwner)
                .toList();
    }

    @Override
    public List<InteractionResponse> getWatched(String userId) {
        return repository.findByUserIdAndStatusOrderByUpdatedAtDesc(userId, WatchStatus.WATCHED)
                .stream()
                .map(this::toResponseWithOwner)
                .toList();
    }

    @Override
    public List<InteractionResponse> getSharedByStatus(String status) {
        WatchStatus watchStatus = WatchStatus.valueOf(status);
        return repository.findByStatusOrderByUpdatedAtDesc(watchStatus)
                .stream()
                .map(this::toResponseWithOwner)
                .toList();
    }

    @Override
    public void removeFromWatchlist(String userId, Long tmdbId) {
        WatchInteraction interaction = repository
                .findByUserIdAndTmdbIdAndMediaType(userId, tmdbId, MediaType.MOVIE)
                .or(() -> repository.findByUserIdAndTmdbIdAndMediaType(userId, tmdbId, MediaType.TV))
                .orElseThrow(() -> new ResourceNotFoundException("Interaction", "tmdbId", tmdbId.toString()));
        repository.delete(interaction);
    }

    private WatchInteraction buildNewInteraction(String userId, Long tmdbId, MediaType mediaType) {
        MovieSnapshot snapshot = catalogService.getMovieSnapshot(tmdbId, mediaType);

        WatchInteraction interaction = new WatchInteraction();
        interaction.setUserId(userId);
        interaction.setTmdbId(tmdbId);
        interaction.setMediaType(mediaType);
        interaction.setMovieSnapshot(snapshot);
        interaction.setAddedToListAt(Instant.now());

        return interaction;
    }

    private InteractionResponse toResponseWithOwner(WatchInteraction interaction) {
        InteractionResponse response = mapper.toResponse(interaction);
        userRepository.findById(interaction.getUserId()).ifPresentOrElse(
                user -> setOwner(response, user),
                () -> {
                    response.setOwnerUsername("unknown");
                    response.setOwnerDisplayName("Usuario");
                }
        );
        return response;
    }

    private void setOwner(InteractionResponse response, User user) {
        response.setOwnerUsername(user.getUsername());
        response.setOwnerDisplayName(user.getDisplayName());
        response.setOwnerAvatarUrl(user.getAvatarUrl());
    }
}
