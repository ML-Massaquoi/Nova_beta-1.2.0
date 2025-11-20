package com.nova.backend.menu.dto;

import java.math.BigDecimal;
import java.util.Set;
import java.util.UUID;

public record MenuItemDto(
        UUID id,
        String name,
        String description,
        BigDecimal price,
        String imageUrl,
        boolean featured,
        Set<String> tags,
        String availabilitySchedule,
        Integer calories,
        Integer spicyLevel,
        Integer sortOrder
) {
}

