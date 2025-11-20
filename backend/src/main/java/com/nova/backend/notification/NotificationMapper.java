package com.nova.backend.notification;

import com.nova.backend.notification.dto.NotificationDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface NotificationMapper {
    @Mapping(target = "createdAt", source = "createdAt")
    @Mapping(target = "readAt", source = "readAt")
    NotificationDto toDto(Notification notification);
    List<NotificationDto> toDtos(Iterable<Notification> notifications);
}

