package com.cinehub;

import com.cinehub.domain.model.WatchInteraction;
import com.cinehub.domain.model.enums.MediaType;
import com.cinehub.domain.model.enums.WatchStatus;
import com.cinehub.infrastructure.persistence.repository.WatchInteractionRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.MongoDBContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Testcontainers
class WatchInteractionRepositoryIT {

    @Container
    static MongoDBContainer mongo = new MongoDBContainer("mongo:7.0");

    @DynamicPropertySource
    static void mongoProps(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", mongo::getReplicaSetUrl);
    }

    @Autowired
    private WatchInteractionRepository repository;

    @AfterEach
    void tearDown() {
        repository.deleteAll();
    }

    @Test
    void shouldSaveAndFindInteraction() {
        WatchInteraction interaction = new WatchInteraction();
        interaction.setUserId("user1");
        interaction.setTmdbId(550L);
        interaction.setMediaType(MediaType.MOVIE);
        interaction.setStatus(WatchStatus.WATCHED);
        interaction.setRating(4.5);
        interaction.setWatchedAt(Instant.now());
        interaction.setAddedToListAt(Instant.now());

        repository.save(interaction);

        Optional<WatchInteraction> found = repository
                .findByUserIdAndTmdbIdAndMediaType("user1", 550L, MediaType.MOVIE);

        assertThat(found).isPresent();
        assertThat(found.get().getRating()).isEqualTo(4.5);
        assertThat(found.get().getStatus()).isEqualTo(WatchStatus.WATCHED);
    }

    @Test
    void shouldFindByUserIdAndStatus() {
        WatchInteraction w1 = new WatchInteraction();
        w1.setUserId("user1");
        w1.setTmdbId(100L);
        w1.setMediaType(MediaType.MOVIE);
        w1.setStatus(WatchStatus.TO_WATCH);
        w1.setAddedToListAt(Instant.now());
        repository.save(w1);

        WatchInteraction w2 = new WatchInteraction();
        w2.setUserId("user1");
        w2.setTmdbId(200L);
        w2.setMediaType(MediaType.TV);
        w2.setStatus(WatchStatus.WATCHED);
        w2.setWatchedAt(Instant.now());
        w2.setAddedToListAt(Instant.now());
        repository.save(w2);

        var watched = repository.findByUserIdAndStatusOrderByUpdatedAtDesc(
                "user1", WatchStatus.WATCHED);

        assertThat(watched).hasSize(1);
        assertThat(watched.get(0).getTmdbId()).isEqualTo(200L);
    }

    @Test
    void shouldReturnFalseWhenInteractionDoesNotExist() {
        boolean exists = repository.existsByUserIdAndTmdbIdAndMediaType(
                "user1", 999L, MediaType.MOVIE);

        assertThat(exists).isFalse();
    }
}
