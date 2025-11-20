package com.nova.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Vehicle {
    
    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_type", nullable = false)
    private VehicleType type;
    
    @Column(name = "vehicle_model")
    private String model;
    
    @Column(name = "plate_number", nullable = false)
    private String plateNumber;
    
    @Column(name = "vehicle_color")
    private String color;
    
    public enum VehicleType {
        MOTORCYCLE("Motorcycle"),
        BICYCLE("Bicycle"), 
        CAR("Car"),
        SCOOTER("Scooter");
        
        private final String displayName;
        
        VehicleType(String displayName) {
            this.displayName = displayName;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
}