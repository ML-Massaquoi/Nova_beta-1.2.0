package com.nova.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryAddress {
    
    @Column(name = "delivery_street", nullable = false)
    private String street;
    
    @Column(name = "delivery_city", nullable = false)
    private String city;
    
    @Column(name = "delivery_district", nullable = false)
    private String district;
    
    @Column(name = "delivery_landmark")
    private String landmark;
    
    @Embedded
    @AttributeOverrides({
        @AttributeOverride(name = "latitude", column = @Column(name = "delivery_latitude")),
        @AttributeOverride(name = "longitude", column = @Column(name = "delivery_longitude")),
        @AttributeOverride(name = "address", column = @Column(name = "delivery_full_address"))
    })
    private Location coordinates;
    
    @Column(name = "delivery_instructions", length = 500)
    private String instructions;
    
    public String getFullAddress() {
        StringBuilder address = new StringBuilder();
        address.append(street);
        if (city != null && !city.isEmpty()) {
            address.append(", ").append(city);
        }
        if (district != null && !district.isEmpty()) {
            address.append(", ").append(district);
        }
        return address.toString();
    }
}