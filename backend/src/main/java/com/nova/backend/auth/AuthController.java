package com.nova.backend.auth;

import com.nova.backend.auth.dto.AuthResponse;
import com.nova.backend.auth.dto.LoginRequest;
import com.nova.backend.auth.dto.OtpResendRequest;
import com.nova.backend.auth.dto.OtpVerificationRequest;
import com.nova.backend.auth.dto.RefreshTokenRequest;
import com.nova.backend.auth.dto.RegisterRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody @Valid RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
        }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody @Valid LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(authService.refresh(request.refreshToken()));
    }

    @PostMapping("/otp/verify")
    public ResponseEntity<Void> verifyOtp(@RequestBody @Valid OtpVerificationRequest request) {
        authService.verifyOtp(request);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/otp/resend")
    public ResponseEntity<Void> resendOtp(@RequestBody OtpResendRequest request) {
        authService.resendOtp(request.email(), request.purpose());
        return ResponseEntity.accepted().build();
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("OK");
    }

    @PostMapping("/create-admin")
    public ResponseEntity<AuthResponse> createAdmin(@RequestBody @Valid RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.createAdmin(request));
    }
}

