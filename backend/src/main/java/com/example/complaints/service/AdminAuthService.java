package com.example.complaints.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AdminAuthService {
    private static final Duration TOKEN_TTL = Duration.ofHours(8);

    private final String adminUsername;
    private final String adminPassword;
    private final SecureRandom secureRandom = new SecureRandom();
    private final Map<String, Instant> activeTokens = new ConcurrentHashMap<>();

    public AdminAuthService(
            @Value("${app.admin.username}") String adminUsername,
            @Value("${app.admin.password}") String adminPassword
    ) {
        this.adminUsername = adminUsername;
        this.adminPassword = adminPassword;
    }

    public Optional<String> login(String username, String password) {
        if (!adminUsername.equals(username) || !adminPassword.equals(password)) {
            return Optional.empty();
        }

        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        activeTokens.put(token, Instant.now().plus(TOKEN_TTL));
        return Optional.of(token);
    }

    public boolean isValid(String token) {
        Instant expiresAt = activeTokens.get(token);
        if (expiresAt == null) {
            return false;
        }
        if (expiresAt.isBefore(Instant.now())) {
            activeTokens.remove(token);
            return false;
        }
        return true;
    }

    public void logout(String token) {
        activeTokens.remove(token);
    }
}
