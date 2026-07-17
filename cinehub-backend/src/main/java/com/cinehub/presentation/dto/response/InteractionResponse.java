package com.cinehub.presentation.dto.response;

import com.cinehub.domain.model.enums.MediaType;
import com.cinehub.domain.model.enums.WatchStatus;
import lombok.Data;

import java.time.Instant;

@Data
public class InteractionResponse {

    private String id;
    private String ownerUsername;
    private String ownerDisplayName;
    private String ownerAvatarUrl;
    private Long tmdbId;
    private MediaType mediaType;
    private WatchStatus status;
    private MovieSnapshotResponse movieSnapshot;
    private Double rating;
    private String review;
    private Instant watchedAt;
    private Instant addedToListAt;
    private Instant createdAt;
    private Instant updatedAt;
}
