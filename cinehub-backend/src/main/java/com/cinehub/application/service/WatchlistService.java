package com.cinehub.application.service;

import com.cinehub.presentation.dto.request.AddToWatchlistRequest;
import com.cinehub.presentation.dto.request.MarkAsWatchedRequest;
import com.cinehub.presentation.dto.response.InteractionResponse;

import java.util.List;

public interface WatchlistService {

    InteractionResponse addToWatchlist(String userId, Long tmdbId, AddToWatchlistRequest request);

    InteractionResponse markAsWatched(String userId, Long tmdbId, MarkAsWatchedRequest request);

    List<InteractionResponse> getWatchlist(String userId);

    List<InteractionResponse> getWatched(String userId);

    List<InteractionResponse> getSharedByStatus(String status);

    void removeFromWatchlist(String userId, Long tmdbId);
}
