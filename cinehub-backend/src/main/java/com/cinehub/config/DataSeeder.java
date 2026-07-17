package com.cinehub.config;

import com.cinehub.domain.model.User;
import com.cinehub.infrastructure.persistence.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            User user1 = new User();
            user1.setUsername("kiara");
            user1.setDisplayName("Kiara");
            user1.setPasswordHash(passwordEncoder.encode("password123"));
            user1.setRole("MEMBER");
            userRepository.save(user1);

            User user2 = new User();
            user2.setUsername("santi");
            user2.setDisplayName("Santi");
            user2.setPasswordHash(passwordEncoder.encode("password123"));
            user2.setRole("MEMBER");
            userRepository.save(user2);

            log.info("Seeded 2 users into MongoDB");
        }
    }
}
