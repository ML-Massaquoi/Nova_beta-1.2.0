package com.nova.backend.menu;

import com.nova.backend.menu.dto.MenuCategoryDto;
import com.nova.backend.menu.dto.MenuItemDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface MenuMapper {
    @Mapping(target = "items", expression = "java(toItemDtos(category.getItems()))")
    MenuCategoryDto toCategoryDto(MenuCategory category);
    MenuItemDto toItemDto(MenuItem item);
    List<MenuItemDto> toItemDtos(Iterable<MenuItem> items);
}

