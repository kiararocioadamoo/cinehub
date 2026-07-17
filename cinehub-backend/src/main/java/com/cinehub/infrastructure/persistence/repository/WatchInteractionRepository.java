package com.cinehub.infrastructure.persistence.repository;

import com.cinehub.domain.model.WatchInteraction;
import com.cinehub.domain.model.enums.MediaType;
import com.cinehub.domain.model.enums.WatchStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface WatchInteractionRepository extends MongoRepository<WatchInteraction, String> {

    Optional<WatchInteraction> findByUserIdAndTmdbIdAndMediaType(
            String userId, Long tmdbId, MediaType mediaType);

    List<WatchInteraction> findByUserIdAndStatusOrderByUpdatedAtDesc(
            String userId, WatchStatus status);

    List<WatchInteraction> findByStatusOrderByUpdatedAtDesc(WatchStatus status);

    List<WatchInteraction> findByUserIdOrderByUpdatedAtDesc(String userId);

    boolean existsByUserIdAndTmdbIdAndMediaType(
            String userId, Long tmdbId, MediaType mediaType);
}
