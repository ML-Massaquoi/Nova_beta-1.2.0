package com.nova.backend.payment;

import com.nova.backend.order.Order;
import com.nova.backend.order.OrderRepository;
import com.nova.backend.payment.dto.CreatePaymentRequest;
import com.nova.backend.payment.dto.PaymentDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final PaymentMapper paymentMapper;

    public PaymentServiceImpl(PaymentRepository paymentRepository,
                              OrderRepository orderRepository,
                              PaymentMapper paymentMapper) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.paymentMapper = paymentMapper;
    }

    @Override
    @Transactional
    public PaymentDto createPayment(CreatePaymentRequest request) {
        Order order = orderRepository.findById(request.orderId())
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setProviderReference(UUID.randomUUID().toString()); // Mock provider reference
        payment.setMethod(request.method());
        payment.setAmount(order.getTotalAmount());
        payment.setCurrency("USD");
        payment.setStatus(PaymentStatus.PENDING);
        
        Payment saved = paymentRepository.save(payment);
        return paymentMapper.toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentDto getPayment(UUID paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        return paymentMapper.toDto(payment);
    }

    @Override
    @Transactional
    public void processWebhook(String provider, String payload) {
        // Mock webhook processing - in real implementation would parse provider-specific payload
        // and update payment status accordingly
    }
}