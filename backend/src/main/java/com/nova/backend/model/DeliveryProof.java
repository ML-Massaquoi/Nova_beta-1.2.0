package com.nova.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDateTime;

@Entity
@Table(name = "delivery_proofs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryProof {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;
    
    @Column(name = "photo_url", nullable = false)
    private String photo;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(nullable = false)
    private LocalDateTime timestamp = LocalDateTime.now();
    
    @Embedded
    @AttributeOverrides({
        @AttributeOverride(name = "latitude", column = @Column(name = "delivery_latitude")),
        @AttributeOverride(name = "longitude", column = @Column(name = "delivery_longitude")),
        @AttributeOverride(name = "address", column = @Column(name = "delivery_address"))
    })
    private Location location;
    
    @Column(length = 500)
    private String notes;
    
    @Column(name = "driver_id", nullable = false)
    private String driverId;
    
    @Column(name = "verification_code")
    private String verificationCode;
    
    @Column(name = "customer_signature")
    private String customerSignature;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "delivery_method")
    private DeliveryMethod deliveryMethod = DeliveryMethod.CONTACTLESS;
}

enum DeliveryMethod {
    CONTACTLESS,
    HAND_TO_CUSTOMER,
    LEFT_AT_DOOR,
    LEFT_WITH_SECURITY
}