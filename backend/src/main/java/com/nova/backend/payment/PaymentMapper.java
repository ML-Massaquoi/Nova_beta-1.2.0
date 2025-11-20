package com.nova.backend.payment;

import com.nova.backend.payment.dto.PaymentDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Mapper(componentModel = "spring")
public interface PaymentMapper {
    
    @Mapping(source = "order.id", target = "orderId")
    @Mapping(source = "providerReference", target = "providerRef")
    @Mapping(source = "createdAt", target = "createdAt")
    PaymentDto toDto(Payment payment);
    
    default LocalDateTime map(Instant instant) {
        return instant != null ? LocalDateTime.ofInstant(instant, ZoneOffset.UTC) : null;
    }
}