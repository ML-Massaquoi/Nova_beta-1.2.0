package com.nova.backend.order;

import com.nova.backend.menu.MenuItem;
import com.nova.backend.menu.MenuItemRepository;
import com.nova.backend.order.dto.CreateOrderRequest;
import com.nova.backend.order.dto.OrderDto;
import com.nova.backend.order.dto.OrderTrackingDto;
import com.nova.backend.user.User;
import com.nova.backend.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderTrackingRepository trackingRepository;
    private final MenuItemRepository menuItemRepository;
    private final UserRepository userRepository;
    private final OrderMapper orderMapper;

    public OrderServiceImpl(OrderRepository orderRepository,
                            OrderTrackingRepository trackingRepository,
                            MenuItemRepository menuItemRepository,
                            UserRepository userRepository,
                            OrderMapper orderMapper) {
        this.orderRepository = orderRepository;
        this.trackingRepository = trackingRepository;
        this.menuItemRepository = menuItemRepository;
        this.userRepository = userRepository;
        this.orderMapper = orderMapper;
    }

    @Override
    @Transactional
    public OrderDto createOrder(CreateOrderRequest request) {
        User user = resolveCurrentUser();
        Order order = new Order();
        order.setUser(user);
        order.setDeliveryAddressJson(request.deliveryAddress());
        order.setInstructions(request.instructions());

        BigDecimal total = BigDecimal.ZERO;
        var orderItems = new ArrayList<OrderItem>();
        request.items().forEach(itemRequest -> {
            MenuItem menuItem = menuItemRepository.findById(itemRequest.menuItemId())
                    .orElseThrow(() -> new IllegalArgumentException("Menu item not found"));
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMenuItem(menuItem);
            orderItem.setQuantity(itemRequest.quantity());
            orderItem.setNotes(itemRequest.notes());
            orderItem.setUnitPrice(menuItem.getPrice());
            orderItems.add(orderItem);
        });
        for (OrderItem item : orderItems) {
            BigDecimal line = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            total = total.add(line);
        }
        order.setItems(new java.util.LinkedHashSet<>(orderItems));
        order.setTotalAmount(total);
        Order saved = orderRepository.save(order);

        OrderTrackingEvent event = new OrderTrackingEvent();
        event.setOrder(saved);
        event.setStatus(saved.getStatus().name());
        event.setMessage("Order created");
        trackingRepository.save(event);

        List<OrderTrackingDto> timeline = trackingRepository.findByOrderIdOrderByCreatedAtAsc(saved.getId())
                .stream()
                .map(orderMapper::toTrackingDto)
                .toList();
        return orderMapper.toDto(saved, timeline);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> myOrders() {
        User user = resolveCurrentUser();
        return orderRepository.findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(order -> {
                    List<OrderTrackingDto> timeline = trackingRepository
                            .findByOrderIdOrderByCreatedAtAsc(order.getId())
                            .stream()
                            .map(orderMapper::toTrackingDto)
                            .toList();
                    return orderMapper.toDto(order, timeline);
                })
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto getOrder(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        List<OrderTrackingDto> timeline = trackingRepository
                .findByOrderIdOrderByCreatedAtAsc(orderId)
                .stream()
                .map(orderMapper::toTrackingDto)
                .toList();
        return orderMapper.toDto(order, timeline);
    }

    private User resolveCurrentUser() {
        var authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            throw new IllegalStateException("Unauthenticated");
        }
        return userRepository.findByEmail(authentication.getName().toLowerCase())
                .orElseThrow(() -> new IllegalStateException("User not found"));
    }
}

