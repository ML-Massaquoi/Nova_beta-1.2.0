package com.nova.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;

@Entity
@Table(name = "drivers")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Driver {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false, unique = true)
    private String email;
    
    @Column(nullable = false)
    private String phone;
    
    @Column(name = "photo_url")
    private String photo;
    
    @Embedded
    private Vehicle vehicle;
    
    @Embedded
    @AttributeOverrides({
        @AttributeOverride(name = "latitude", column = @Column(name = "current_latitude")),
        @AttributeOverride(name = "longitude", column = @Column(name = "current_longitude")),
        @AttributeOverride(name = "address", column = @Column(name = "current_address"))
    })
    private Location currentLocation;
    
    @Column(nullable = false, precision = 3, scale = 2)
    private BigDecimal rating = BigDecimal.valueOf(5.0);
    
    @Column(name = "total_ratings")
    private Integer totalRatings = 0;
    
    @Column(name = "is_online")
    private Boolean isOnline = false;
    
    @Column(name = "is_available")
    private Boolean isAvailable = true;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private DriverStatus status = DriverStatus.OFFLINE;
    
    @OneToMany(mappedBy = "driver", fetch = FetchType.LAZY)
    private List<Order> currentOrders = new ArrayList<>();
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "last_location_update")
    private LocalDateTime lastLocationUpdate;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
    
    public void updateLocation(double latitude, double longitude, String address) {
        if (this.currentLocation == null) {
            this.currentLocation = new Location();
        }
        this.currentLocation.setLatitude(latitude);
        this.currentLocation.setLongitude(longitude);
        this.currentLocation.setAddress(address);
        this.lastLocationUpdate = LocalDateTime.now();
    }
    
    public void updateRating(BigDecimal newRating) {
        if (this.totalRatings == 0) {
            this.rating = newRating;
            this.totalRatings = 1;
        } else {
            BigDecimal totalScore = this.rating.multiply(BigDecimal.valueOf(this.totalRatings));
            totalScore = totalScore.add(newRating);
            this.totalRatings++;
            this.rating = totalScore.divide(BigDecimal.valueOf(this.totalRatings), 2, BigDecimal.ROUND_HALF_UP);
        }
    }
    
    public boolean canTakeOrder() {
        return this.isOnline && this.isAvailable && 
               this.status == DriverStatus.AVAILABLE &&
               this.currentOrders.size() < 3; // Max 3 concurrent orders
    }
}

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
class Vehicle {
    
    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_type")
    private VehicleType type;
    
    @Column(name = "vehicle_model")
    private String model;
    
    @Column(name = "plate_number")
    private String plateNumber;
    
    @Column(name = "vehicle_color")
    private String color;
}

enum VehicleType {
    MOTORCYCLE,
    BICYCLE,
    CAR
}

enum DriverStatus {
    OFFLINE,
    AVAILABLE,
    BUSY,
    ON_DELIVERY
}