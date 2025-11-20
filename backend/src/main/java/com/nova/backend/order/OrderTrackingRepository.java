package com.nova.backend.order;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OrderTrackingRepository extends JpaRepository<OrderTrackingEvent, UUID> {
    List<OrderTrackingEvent> findByOrderIdOrderByCreatedAtAsc(UUID orderId);
}

