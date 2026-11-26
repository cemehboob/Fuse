package com.fuse.platform.web;

import com.fuse.platform.domain.User;
import com.fuse.platform.security.JwtTokenProvider;
import com.fuse.platform.service.AuditService;
import com.fuse.platform.store.FuseConfigStore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final FuseConfigStore store;
    private final AuditService auditService;

    public AuthController(
            AuthenticationManager authenticationManager,
            JwtTokenProvider tokenProvider,
            FuseConfigStore store,
            AuditService auditService) {
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.store = store;
        this.auditService = auditService;
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {}
    public record LoginResponse(String token, String username, String fullName, String role) {}

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest req) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.username(), req.password()));
        User user = store.findUserByUsername(auth.getName()).orElseThrow();
        user.setLastLoginAt(OffsetDateTime.now());
        user.setFailedAttempts(0);
        store.saveUser(user);

        String token = tokenProvider.generateToken(user.getUsername(), user.getRole().getName());
        auditService.record("LOGIN", "USER", user.getUsername(), Map.of("configSource", store.getSourceType()));
        return ResponseEntity.ok(new LoginResponse(token, user.getUsername(), user.getFullName(), user.getRole().getName()));
    }
}
