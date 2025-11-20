package com.nova.backend.menu;

import com.nova.backend.menu.dto.MenuCategoryDto;
import com.nova.backend.menu.dto.MenuItemDto;

import java.util.List;
import java.util.UUID;

public interface MenuService {
    List<MenuCategoryDto> fetchMenu();
    MenuCategoryDto getCategory(UUID categoryId);
    MenuItemDto createItem(UUID categoryId, MenuItemDto payload);
}

