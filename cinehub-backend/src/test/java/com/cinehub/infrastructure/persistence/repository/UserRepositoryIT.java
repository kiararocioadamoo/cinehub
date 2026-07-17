package com.cinehub.infrastructure.persistence.repository;

import com.cinehub.domain.model.User;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.MongoDBContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Testcontainers
class UserRepositoryIT {

    @Container
    static MongoDBContainer mongo = new MongoDBContainer("mongo:7.0");

    @DynamicPropertySource
    static void mongoProps(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", mongo::getReplicaSetUrl);
    }

    @Autowired
    private UserRepository repository;

    @AfterEach
    void tearDown() {
        repository.deleteAll();
    }

    @Test
    void shouldSaveAndFindUser() {
        User user = new User();
        user.setUsername("juan");
        user.setDisplayName("Juan");
        user.setPasswordHash("$2a$10$hash");
        user.setRole("MEMBER");

        repository.save(user);

        Optional<User> found = repository.findByUsername("juan");

        assertThat(found).isPresent();
        assertThat(found.get().getDisplayName()).isEqualTo("Juan");
        assertThat(found.get().getRole()).isEqualTo("MEMBER");
    }

    @Test
    void shouldReturnEmptyWhenUsernameNotFound() {
        Optional<User> found = repository.findByUsername("nonexistent");

        assertThat(found).isEmpty();
    }

    @Test
    void shouldCountUsers() {
        User user1 = new User();
        user1.setUsername("juan");
        user1.setPasswordHash("hash");
        repository.save(user1);

        User user2 = new User();
        user2.setUsername("maria");
        user2.setPasswordHash("hash");
        repository.save(user2);

        assertThat(repository.count()).isEqualTo(2);
    }
}
