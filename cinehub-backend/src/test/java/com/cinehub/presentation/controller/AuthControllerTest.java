package com.cinehub.presentation.controller;

import com.cinehub.config.JwtService;
import com.cinehub.config.SecurityConfig;
import com.cinehub.domain.model.User;
import com.cinehub.infrastructure.persistence.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@Import(SecurityConfig.class)
class AuthControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @MockitoBean
    private AuthenticationManager authenticationManager;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private org.springframework.security.core.userdetails.UserDetailsService userDetailsService;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void shouldLoginSuccessfully() throws Exception {
        User user = new User();
        user.setId("id1");
        user.setUsername("juan");
        user.setDisplayName("Juan");
        user.setPasswordHash("$2a$10$hash");
        user.setRole("MEMBER");

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(new UsernamePasswordAuthenticationToken("juan", null));
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(user)).thenReturn("mock-jwt-token");

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content("{\"username\":\"juan\",\"password\":\"password123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mock-jwt-token"))
                .andExpect(jsonPath("$.username").value("juan"))
                .andExpect(jsonPath("$.displayName").value("Juan"));
    }

    @Test
    void shouldReturn400WhenMissingFields() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldUpdateProfileAvatarWithoutAuthentication() throws Exception {
        User user = new User();
        user.setId("id1");
        user.setUsername("kiara");
        user.setDisplayName("Kiara");
        user.setPasswordHash("$2a$10$hash");
        user.setRole("MEMBER");
        user.setAvatarUrl(null);

        when(userRepository.findByUsername("kiara")).thenReturn(Optional.of(user));

        String dataUrl = "data:image/png;base64,aGVsbG8=";

        mockMvc.perform(put("/api/v1/auth/profiles/kiara/avatar")
                        .contentType("application/json")
                        .content("{\"avatarUrl\":\"" + dataUrl + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("kiara"))
                .andExpect(jsonPath("$.displayName").value("Kiara"))
                .andExpect(jsonPath("$.avatarUrl").value(dataUrl));

        verify(userRepository).save(user);
    }

    @Test
    void shouldReturn400WhenProfileAvatarTooLarge() throws Exception {
        String tooLargeDataUrl = "data:image/png;base64," + "A".repeat(700 * 1024);

        mockMvc.perform(put("/api/v1/auth/profiles/kiara/avatar")
                        .contentType("application/json")
                        .content("{\"avatarUrl\":\"" + tooLargeDataUrl + "\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenProfileAvatarNotDataImage() throws Exception {
        mockMvc.perform(put("/api/v1/auth/profiles/kiara/avatar")
                        .contentType("application/json")
                        .content("{\"avatarUrl\":\"https://example.com/avatar.png\"}"))
                .andExpect(status().isBadRequest());
    }
}
