package com.cinehub.presentation.controller;

import com.cinehub.application.service.WatchlistService;
import com.cinehub.config.JwtService;
import com.cinehub.presentation.dto.request.AddToWatchlistRequest;
import com.cinehub.presentation.dto.request.MarkAsWatchedRequest;
import com.cinehub.presentation.dto.response.InteractionResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/watchlist")
@RequiredArgsConstructor
public class WatchlistController {

    private final WatchlistService watchlistService;
    private final JwtService jwtService;

    @PostMapping("/{tmdbId}")
    public ResponseEntity<InteractionResponse> addToWatchlist(
            @PathVariable Long tmdbId,
            @Valid @RequestBody AddToWatchlistRequest request,
            HttpServletRequest httpRequest
    ) {
        String userId = extractUserId(httpRequest);
        InteractionResponse response = watchlistService.addToWatchlist(userId, tmdbId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{tmdbId}/watched")
    public ResponseEntity<InteractionResponse> markAsWatched(
            @PathVariable Long tmdbId,
            @Valid @RequestBody MarkAsWatchedRequest request,
            HttpServletRequest httpRequest
    ) {
        String userId = extractUserId(httpRequest);
        InteractionResponse response = watchlistService.markAsWatched(userId, tmdbId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<InteractionResponse>> getWatchlist(HttpServletRequest httpRequest) {
        String userId = extractUserId(httpRequest);
        return ResponseEntity.ok(watchlistService.getWatchlist(userId));
    }

    @GetMapping("/watched")
    public ResponseEntity<List<InteractionResponse>> getWatched(HttpServletRequest httpRequest) {
        String userId = extractUserId(httpRequest);
        return ResponseEntity.ok(watchlistService.getWatched(userId));
    }

    @GetMapping("/shared")
    public ResponseEntity<List<InteractionResponse>> getShared(
            @RequestParam(defaultValue = "TO_WATCH") String status
    ) {
        return ResponseEntity.ok(watchlistService.getSharedByStatus(status));
    }

    @DeleteMapping("/{tmdbId}")
    public ResponseEntity<Void> removeFromWatchlist(
            @PathVariable Long tmdbId,
            HttpServletRequest httpRequest
    ) {
        String userId = extractUserId(httpRequest);
        watchlistService.removeFromWatchlist(userId, tmdbId);
        return ResponseEntity.noContent().build();
    }

    private String extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        String jwt = authHeader.substring(7);
        return jwtService.extractUserId(jwt);
    }
}
