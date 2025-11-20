package com.nova.backend.menu;

import com.nova.backend.menu.dto.MenuCategoryDto;
import com.nova.backend.menu.dto.MenuItemDto;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping("/categories")
    public ResponseEntity<List<MenuCategoryDto>> categories() {
        return ResponseEntity.ok(menuService.fetchMenu());
    }

    @GetMapping("/categories/{id}")
    public ResponseEntity<MenuCategoryDto> category(@PathVariable UUID id) {
        return ResponseEntity.ok(menuService.getCategory(id));
    }

    @PostMapping("/categories/{id}/items")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MenuItemDto> createItem(@PathVariable UUID id,
                                                  @RequestBody @Valid MenuItemDto payload) {
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.createItem(id, payload));
    }
}

