package com.nova.backend.menu.dto;

import java.util.List;
import java.util.UUID;

public record MenuCategoryDto(
        UUID id,
        String name,
        String slug,
        String description,
        Integer sortOrder,
        List<MenuItemDto> items
) {
}

