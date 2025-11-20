package com.nova.backend.service;

import com.nova.backend.model.Driver;
import com.nova.backend.model.Location;
import com.nova.backend.model.Order;
import com.nova.backend.repository.DriverRepository;
import com.nova.backend.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DriverService {
    
    private final DriverRepository driverRepository;
    private final OrderRepository orderRepository;
    private final NotificationService notificationService;
    
    public Optional<Driver> getDriver(String driverId) {
        return driverRepository.findById(driverId);
    }
    
    public List<Driver> getAvailableDrivers() {
        return driverRepository.findByIsOnlineTrueAndIsAvailableTrue();
    }
    
    @Transactional
    public Driver updateDriverLocation(String driverId, Location location) {
        Driver driver = driverRepository.findById(driverId)
            .orElseThrow(() -> new RuntimeException("Driver not found"));
        
        driver.setCurrentLocation(location);
        driver.setLastLocationUpdate(LocalDateTime.now());
        
        Driver savedDriver = driverRepository.save(driver);
        
        // Notify customers tracking orders with this driver
        notifyCustomersOfDriverLocationUpdate(savedDriver);
        
        return savedDriver;
    }
    
    @Transactional
    public Driver setDriverOnlineStatus(String driverId, boolean isOnline) {
        Driver driver = driverRepository.findById(driverId)
            .orElseThrow(() -> new RuntimeException("Driver not found"));
        
        driver.setIsOnline(isOnline);
        if (!isOnline) {
            driver.setIsAvailable(false);
        }
        
        return driverRepository.save(driver);
    }
    
    @Transactional
    public Driver setDriverAvailability(String driverId, boolean isAvailable) {
        Driver driver = driverRepository.findById(driverId)
            .orElseThrow(() -> new RuntimeException("Driver not found"));
        
        if (driver.getIsOnline()) {
            driver.setIsAvailable(isAvailable);
        }
        
        return driverRepository.save(driver);
    }
    
    @Transactional
    public Driver assignDriverToOrder(String orderId, String driverId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        Driver driver = driverRepository.findById(driverId)
            .orElseThrow(() -> new RuntimeException("Driver not found"));
        
        if (!driver.getIsOnline() || !driver.getIsAvailable()) {
            throw new RuntimeException("Driver is not available");
        }
        
        order.setDriver(driver);
        driver.setIsAvailable(false);
        
        orderRepository.save(order);
        Driver savedDriver = driverRepository.save(driver);
        
        // Send notifications
        notificationService.sendDriverAssignmentNotification(order, driver);
        
        return savedDriver;
    }
    
    public Driver findOptimalDriver(Location deliveryLocation) {
        List<Driver> availableDrivers = getAvailableDrivers();
        
        if (availableDrivers.isEmpty()) {
            return null;
        }
        
        // Simple distance-based assignment (in real app, consider traffic, driver ratings, etc.)
        Driver optimalDriver = null;
        double minDistance = Double.MAX_VALUE;
        
        for (Driver driver : availableDrivers) {
            if (driver.getCurrentLocation() != null) {
                double distance = calculateDistance(
                    driver.getCurrentLocation(), 
                    deliveryLocation
                );
                
                if (distance < minDistance) {
                    minDistance = distance;
                    optimalDriver = driver;
                }
            }
        }
        
        return optimalDriver;
    }
    
    public List<Order> getDriverActiveOrders(String driverId) {
        return orderRepository.findByDriverIdAndStatusIn(driverId, 
            List.of(Order.OrderStatus.READY_FOR_PICKUP, Order.OrderStatus.OUT_FOR_DELIVERY));
    }
    
    public List<Order> optimizeDeliveryRoute(String driverId) {
        List<Order> activeOrders = getDriverActiveOrders(driverId);
        
        // Simple route optimization (in real app, use proper routing algorithms)
        // For now, just sort by creation time
        return activeOrders.stream()
            .sorted((o1, o2) -> o1.getCreatedAt().compareTo(o2.getCreatedAt()))
            .toList();
    }
    
    private void notifyCustomersOfDriverLocationUpdate(Driver driver) {
        List<Order> activeOrders = getDriverActiveOrders(driver.getId());
        
        for (Order order : activeOrders) {
            if (order.getStatus() == Order.OrderStatus.OUT_FOR_DELIVERY) {
                // Send real-time location update to customer
                notificationService.sendDriverLocationUpdate(order, driver.getCurrentLocation());
            }
        }
    }
    
    private double calculateDistance(Location point1, Location point2) {
        final int R = 6371; // Earth's radius in km
        
        double latDistance = Math.toRadians(point2.getLatitude() - point1.getLatitude());
        double lonDistance = Math.toRadians(point2.getLongitude() - point1.getLongitude());
        
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(point1.getLatitude())) 
                * Math.cos(Math.toRadians(point2.getLatitude()))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        return R * c;
    }
}