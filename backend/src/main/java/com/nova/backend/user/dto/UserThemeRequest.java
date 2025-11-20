package com.nova.backend.user.dto;

import jakarta.validation.constraints.NotBlank;

public record UserThemeRequest(@NotBlank String theme) {
}

