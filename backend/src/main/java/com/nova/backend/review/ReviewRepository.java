package com.nova.backend.review;

import com.nova.backend.menu.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ReviewRepository extends JpaRepository<Review, UUID> {
    List<Review> findByMenuItemOrderByCreatedAtDesc(MenuItem menuItem);
}

