package com.cinehub.domain.model;

import com.cinehub.domain.model.enums.MediaType;
import com.cinehub.domain.model.enums.WatchStatus;
import lombok.Data;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Data
@Document(collection = "watch_interactions")
@CompoundIndexes({
    @CompoundIndex(name = "user_status_idx", def = "{'userId': 1, 'status': 1}")
})
public class WatchInteraction {

    @Id
    private String id;

    @Indexed
    private String userId;

    private Long tmdbId;

    private MediaType mediaType;

    private WatchStatus status;

    private MovieSnapshot movieSnapshot;

    private Double rating;

    private String review;

    private Instant watchedAt;

    private Instant addedToListAt;

    private List<String> sharedWith;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
