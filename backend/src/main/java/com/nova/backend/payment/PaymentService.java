package com.nova.backend.payment;

import com.nova.backend.payment.dto.PaymentDto;
import com.nova.backend.payment.dto.CreatePaymentRequest;

import java.util.UUID;

public interface PaymentService {
    PaymentDto createPayment(CreatePaymentRequest request);
    PaymentDto getPayment(UUID paymentId);
    void processWebhook(String provider, String payload);
}