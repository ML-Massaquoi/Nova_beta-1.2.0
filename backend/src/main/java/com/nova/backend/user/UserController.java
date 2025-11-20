package com.nova.backend.user;

import com.nova.backend.user.dto.UserSummary;
import com.nova.backend.user.dto.UserThemeRequest;
import com.nova.backend.user.dto.UserUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserSummary> me() {
        return ResponseEntity.ok(userService.getCurrentUser());
    }

    @PatchMapping("/theme")
    public ResponseEntity<UserSummary> theme(@RequestBody @Valid UserThemeRequest request) {
        return ResponseEntity.ok(userService.updateTheme(request));
    }

    @PutMapping("/me")
    public ResponseEntity<UserSummary> updateProfile(@RequestBody @Valid UserUpdateRequest request) {
        return ResponseEntity.ok(userService.updateProfile(request));
    }
}

