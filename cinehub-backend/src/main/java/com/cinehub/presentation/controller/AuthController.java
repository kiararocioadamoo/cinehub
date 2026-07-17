package com.cinehub.presentation.controller;

import com.cinehub.config.JwtService;
import com.cinehub.domain.model.User;
import com.cinehub.infrastructure.persistence.repository.UserRepository;
import com.cinehub.presentation.dto.request.AvatarUpdateRequest;
import com.cinehub.presentation.dto.request.LoginRequest;
import com.cinehub.presentation.dto.response.LoginResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

import com.cinehub.presentation.dto.response.ProfileResponse;

import java.util.Base64;
import java.util.List;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow();

        String token = jwtService.generateToken(user);

        return ResponseEntity.ok(toLoginResponse(token, user));
    }

    @GetMapping("/profiles")
    public ResponseEntity<List<ProfileResponse>> getProfiles() {
        List<ProfileResponse> profiles = userRepository.findAll().stream()
                .map(u -> new ProfileResponse(u.getUsername(), u.getDisplayName(), u.getAvatarUrl()))
                .toList();
        return ResponseEntity.ok(profiles);
    }

    @PutMapping("/avatar")
    public ResponseEntity<LoginResponse> updateAvatar(
            @Valid @RequestBody AvatarUpdateRequest request,
            HttpServletRequest httpRequest
    ) {
        String userId = extractUserId(httpRequest);
        User user = userRepository.findById(userId).orElseThrow();

        String avatarUrl = request.getAvatarUrl();
        if (avatarUrl != null && avatarUrl.startsWith("data:image")) {
            String base64Data = avatarUrl.substring(avatarUrl.indexOf(",") + 1);
            byte[] decoded = Base64.getDecoder().decode(base64Data);
            if (decoded.length > 500 * 1024) {
                return ResponseEntity.badRequest().build();
            }
        }

        user.setAvatarUrl(avatarUrl);
        userRepository.save(user);

        String token = jwtService.generateToken(user);
        return ResponseEntity.ok(toLoginResponse(token, user));
    }

    private LoginResponse toLoginResponse(String token, User user) {
        return new LoginResponse(token, user.getUsername(), user.getDisplayName(), user.getAvatarUrl());
    }

    private String extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        String jwt = authHeader.substring(7);
        return jwtService.extractUserId(jwt);
    }
}
