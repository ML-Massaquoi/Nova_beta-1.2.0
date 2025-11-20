package com.nova.backend.order;

import com.nova.backend.order.dto.OrderDto;
import com.nova.backend.order.dto.OrderItemDto;
import com.nova.backend.order.dto.OrderTrackingDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface OrderMapper {
    @Mapping(target = "deliveryAddress", source = "order.deliveryAddressJson")
    @Mapping(target = "items", expression = "java(toItemDtos(order.getItems()))")
    @Mapping(target = "timeline", source = "timeline")
    OrderDto toDto(Order order, List<OrderTrackingDto> timeline);

    @Mapping(target = "menuItemId", source = "menuItem.id")
    @Mapping(target = "name", source = "menuItem.name")
    OrderItemDto toItemDto(OrderItem item);

    OrderTrackingDto toTrackingDto(OrderTrackingEvent event);

    List<OrderItemDto> toItemDtos(Iterable<OrderItem> items);

    List<OrderTrackingDto> toTrackingDtos(Iterable<OrderTrackingEvent> events);
}

