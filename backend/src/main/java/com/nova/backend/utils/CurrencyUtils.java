package com.nova.backend.utils;

import com.nova.backend.config.CurrencyConfig;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Utility class for currency operations in Sierra Leone context
 */
@Component
public class CurrencyUtils {

    private final CurrencyConfig.CurrencyFormatter formatter;

    public CurrencyUtils(CurrencyConfig.CurrencyFormatter formatter) {
        this.formatter = formatter;
    }

    /**
     * Format amount as Sierra Leone Leone currency
     */
    public String formatCurrency(BigDecimal amount) {
        return formatter.format(amount);
    }

    /**
     * Format amount as compact currency
     */
    public String formatCompactCurrency(BigDecimal amount) {
        return formatter.formatCompact(amount);
    }

    /**
     * Parse currency string to BigDecimal
     */
    public BigDecimal parseCurrency(String currencyString) {
        return formatter.parse(currencyString);
    }

    /**
     * Calculate delivery fee based on order amount and location
     */
    public BigDecimal calculateDeliveryFee(BigDecimal orderAmount, String deliveryZone, boolean isPremium) {
        if (orderAmount.compareTo(CurrencyConfig.FREE_DELIVERY_THRESHOLD) >= 0) {
            return BigDecimal.ZERO; // Free delivery for orders above threshold
        }

        BigDecimal baseFee = isPremium ? 
            CurrencyConfig.PREMIUM_DELIVERY_FEE : 
            CurrencyConfig.BASE_DELIVERY_FEE;

        // Adjust fee based on delivery zone
        switch (deliveryZone.toLowerCase()) {
            case "central":
                return baseFee;
            case "east":
            case "west":
                return baseFee.multiply(new BigDecimal("1.2")); // 20% increase
            case "rural":
                return baseFee.multiply(new BigDecimal("1.5")); // 50% increase
            default:
                return baseFee;
        }
    }

    /**
     * Calculate order total with tax and delivery
     */
    public OrderTotal calculateOrderTotal(BigDecimal subtotal, BigDecimal deliveryFee, 
                                        BigDecimal discountAmount, BigDecimal taxRate) {
        if (subtotal == null) subtotal = BigDecimal.ZERO;
        if (deliveryFee == null) deliveryFee = BigDecimal.ZERO;
        if (discountAmount == null) discountAmount = BigDecimal.ZERO;
        if (taxRate == null) taxRate = CurrencyConfig.DEFAULT_TAX_RATE;

        // Apply discount to subtotal
        BigDecimal discountedSubtotal = subtotal.subtract(discountAmount);
        if (discountedSubtotal.compareTo(BigDecimal.ZERO) < 0) {
            discountedSubtotal = BigDecimal.ZERO;
        }

        // Calculate tax on discounted subtotal (not on delivery)
        BigDecimal taxAmount = formatter.calculateTax(discountedSubtotal, taxRate);

        // Calculate total
        BigDecimal total = discountedSubtotal.add(deliveryFee).add(taxAmount);

        return new OrderTotal(
            formatter.roundAmount(subtotal),
            formatter.roundAmount(discountAmount),
            formatter.roundAmount(discountedSubtotal),
            formatter.roundAmount(deliveryFee),
            formatter.roundAmount(taxAmount),
            formatter.roundAmount(total),
            taxRate
        );
    }

    /**
     * Check if order meets minimum amount requirement
     */
    public boolean meetsMinimumOrder(BigDecimal amount) {
        return amount != null && amount.compareTo(CurrencyConfig.MINIMUM_ORDER_AMOUNT) >= 0;
    }

    /**
     * Calculate remaining amount to reach free delivery
     */
    public BigDecimal amountToFreeDelivery(BigDecimal currentAmount) {
        if (currentAmount == null) {
            return CurrencyConfig.FREE_DELIVERY_THRESHOLD;
        }
        
        BigDecimal remaining = CurrencyConfig.FREE_DELIVERY_THRESHOLD.subtract(currentAmount);
        return remaining.compareTo(BigDecimal.ZERO) > 0 ? remaining : BigDecimal.ZERO;
    }

    /**
     * Calculate tip suggestions based on order amount
     */
    public TipSuggestions calculateTipSuggestions(BigDecimal orderAmount) {
        if (orderAmount == null || orderAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return new TipSuggestions(BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO);
        }

        BigDecimal tip10 = formatter.calculateTax(orderAmount, new BigDecimal("10"));
        BigDecimal tip15 = formatter.calculateTax(orderAmount, new BigDecimal("15"));
        BigDecimal tip20 = formatter.calculateTax(orderAmount, new BigDecimal("20"));

        return new TipSuggestions(
            formatter.roundAmount(tip10),
            formatter.roundAmount(tip15),
            formatter.roundAmount(tip20)
        );
    }

    /**
     * Validate payment amount
     */
    public ValidationResult validatePaymentAmount(BigDecimal amount, BigDecimal expectedAmount) {
        if (amount == null) {
            return new ValidationResult(false, "Payment amount cannot be null");
        }

        if (!formatter.isValidAmount(amount)) {
            return new ValidationResult(false, "Invalid payment amount");
        }

        if (expectedAmount != null && amount.compareTo(expectedAmount) != 0) {
            return new ValidationResult(false, 
                String.format("Payment amount %s does not match expected amount %s", 
                    formatCurrency(amount), formatCurrency(expectedAmount)));
        }

        return new ValidationResult(true, "Valid payment amount");
    }

    /**
     * Convert amount between different scales (e.g., cents to main currency)
     */
    public BigDecimal convertFromCents(long cents) {
        return new BigDecimal(cents).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
    }

    /**
     * Convert amount to cents for payment processing
     */
    public long convertToCents(BigDecimal amount) {
        if (amount == null) return 0;
        return amount.multiply(new BigDecimal("100")).longValue();
    }

    /**
     * Data class for order total calculation
     */
    public static class OrderTotal {
        private final BigDecimal subtotal;
        private final BigDecimal discountAmount;
        private final BigDecimal discountedSubtotal;
        private final BigDecimal deliveryFee;
        private final BigDecimal taxAmount;
        private final BigDecimal total;
        private final BigDecimal taxRate;

        public OrderTotal(BigDecimal subtotal, BigDecimal discountAmount, BigDecimal discountedSubtotal,
                         BigDecimal deliveryFee, BigDecimal taxAmount, BigDecimal total, BigDecimal taxRate) {
            this.subtotal = subtotal;
            this.discountAmount = discountAmount;
            this.discountedSubtotal = discountedSubtotal;
            this.deliveryFee = deliveryFee;
            this.taxAmount = taxAmount;
            this.total = total;
            this.taxRate = taxRate;
        }

        // Getters
        public BigDecimal getSubtotal() { return subtotal; }
        public BigDecimal getDiscountAmount() { return discountAmount; }
        public BigDecimal getDiscountedSubtotal() { return discountedSubtotal; }
        public BigDecimal getDeliveryFee() { return deliveryFee; }
        public BigDecimal getTaxAmount() { return taxAmount; }
        public BigDecimal getTotal() { return total; }
        public BigDecimal getTaxRate() { return taxRate; }
    }

    /**
     * Data class for tip suggestions
     */
    public static class TipSuggestions {
        private final BigDecimal tip10Percent;
        private final BigDecimal tip15Percent;
        private final BigDecimal tip20Percent;

        public TipSuggestions(BigDecimal tip10Percent, BigDecimal tip15Percent, BigDecimal tip20Percent) {
            this.tip10Percent = tip10Percent;
            this.tip15Percent = tip15Percent;
            this.tip20Percent = tip20Percent;
        }

        // Getters
        public BigDecimal getTip10Percent() { return tip10Percent; }
        public BigDecimal getTip15Percent() { return tip15Percent; }
        public BigDecimal getTip20Percent() { return tip20Percent; }
    }

    /**
     * Data class for validation results
     */
    public static class ValidationResult {
        private final boolean valid;
        private final String message;

        public ValidationResult(boolean valid, String message) {
            this.valid = valid;
            this.message = message;
        }

        // Getters
        public boolean isValid() { return valid; }
        public String getMessage() { return message; }
    }
}