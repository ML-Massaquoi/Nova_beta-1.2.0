package com.nova.backend.menu;

import com.nova.backend.menu.dto.MenuCategoryDto;
import com.nova.backend.menu.dto.MenuItemDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class MenuServiceImpl implements MenuService {

    private final MenuCategoryRepository categoryRepository;
    private final MenuItemRepository itemRepository;
    private final MenuMapper menuMapper;

    public MenuServiceImpl(MenuCategoryRepository categoryRepository,
                           MenuItemRepository itemRepository,
                           MenuMapper menuMapper) {
        this.categoryRepository = categoryRepository;
        this.itemRepository = itemRepository;
        this.menuMapper = menuMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<MenuCategoryDto> fetchMenu() {
        return categoryRepository.findAll().stream()
                .sorted((a, b) -> Integer.compare(a.getSortOrder(), b.getSortOrder()))
                .map(menuMapper::toCategoryDto)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public MenuCategoryDto getCategory(UUID categoryId) {
        MenuCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        return menuMapper.toCategoryDto(category);
    }

    @Override
    @Transactional
    public MenuItemDto createItem(UUID categoryId, MenuItemDto payload) {
        MenuCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        MenuItem item = new MenuItem();
        item.setCategory(category);
        item.setName(payload.name());
        item.setDescription(payload.description());
        item.setPrice(payload.price());
        item.setImageUrl(payload.imageUrl());
        item.setFeatured(payload.featured());
        item.setTags(payload.tags());
        item.setAvailabilitySchedule(payload.availabilitySchedule());
        item.setCalories(payload.calories());
        item.setSpicyLevel(payload.spicyLevel());
        item.setSortOrder(payload.sortOrder());
        MenuItem saved = itemRepository.save(item);
        return menuMapper.toItemDto(saved);
    }
}

