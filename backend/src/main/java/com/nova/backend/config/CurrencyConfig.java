package com.nova.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Currency;
import java.util.Locale;

/**
 * Configuration for Sierra Leone Leone (NLE) currency support
 */
@Configuration
public class CurrencyConfig {

    public static final String CURRENCY_CODE = "SLL"; // Sierra Leone Leone ISO code
    public static final String CURRENCY_SYMBOL = "Le";
    public static final String CURRENCY_DISPLAY = "NLE"; // New Leone display
    public static final Locale SIERRA_LEONE_LOCALE = new Locale("en", "SL");
    
    // Tax rates for Sierra Leone
    public static final BigDecimal DEFAULT_TAX_RATE = new BigDecimal("15.00"); // 15% GST
    public static final BigDecimal SERVICE_TAX_RATE = new BigDecimal("10.00"); // 10% service tax
    
    // Delivery fees
    public static final BigDecimal BASE_DELIVERY_FEE = new BigDecimal("5000.00"); // NLE 5,000
    public static final BigDecimal PREMIUM_DELIVERY_FEE = new BigDecimal("8000.00"); // NLE 8,000
    
    // Minimum order amounts
    public static final BigDecimal MINIMUM_ORDER_AMOUNT = new BigDecimal("10000.00"); // NLE 10,000
    public static final BigDecimal FREE_DELIVERY_THRESHOLD = new BigDecimal("50000.00"); // NLE 50,000

    @Bean
    @Primary
    public CurrencyFormatter currencyFormatter() {
        return new CurrencyFormatter();
    }

    /**
     * Currency formatter for Sierra Leone Leone
     */
    public static class CurrencyFormatter {
        
        private final NumberFormat numberFormat;
        
        public CurrencyFormatter() {
            this.numberFormat = NumberFormat.getNumberInstance(SIERRA_LEONE_LOCALE);
            this.numberFormat.setMinimumFractionDigits(2);
            this.numberFormat.setMaximumFractionDigits(2);
        }
        
        /**
         * Format amount as Sierra Leone Leone currency
         * @param amount the amount to format
         * @return formatted currency string (e.g., "NLE 1,234.56")
         */
        public String format(BigDecimal amount) {
            if (amount == null) {
                return CURRENCY_DISPLAY + " 0.00";
            }
            return CURRENCY_DISPLAY + " " + numberFormat.format(amount);
        }
        
        /**
         * Format amount as compact currency (e.g., "NLE 1.2K", "NLE 1.5M")
         * @param amount the amount to format
         * @return compact formatted currency string
         */
        public String formatCompact(BigDecimal amount) {
            if (amount == null || amount.compareTo(BigDecimal.ZERO) == 0) {
                return CURRENCY_DISPLAY + " 0";
            }
            
            BigDecimal absAmount = amount.abs();
            String suffix = "";
            BigDecimal divisor = BigDecimal.ONE;
            
            if (absAmount.compareTo(new BigDecimal("1000000")) >= 0) {
                suffix = "M";
                divisor = new BigDecimal("1000000");
            } else if (absAmount.compareTo(new BigDecimal("1000")) >= 0) {
                suffix = "K";
                divisor = new BigDecimal("1000");
            }
            
            if (!suffix.isEmpty()) {
                BigDecimal compactValue = amount.divide(divisor, 1, BigDecimal.ROUND_HALF_UP);
                return CURRENCY_DISPLAY + " " + compactValue + suffix;
            }
            
            return format(amount);
        }
        
        /**
         * Parse currency string to BigDecimal
         * @param currencyString string like "NLE 1,234.56" or "1,234.56"
         * @return parsed BigDecimal or zero if invalid
         */
        public BigDecimal parse(String currencyString) {
            if (currencyString == null || currencyString.trim().isEmpty()) {
                return BigDecimal.ZERO;
            }
            
            // Remove currency symbols and normalize
            String cleanString = currencyString
                    .replaceAll("(?i)(NLE|Le)", "")
                    .replaceAll("[^\\d.,\\-]", "")
                    .trim();
            
            if (cleanString.isEmpty()) {
                return BigDecimal.ZERO;
            }
            
            try {
                // Handle comma as thousands separator
                cleanString = cleanString.replaceAll(",", "");
                return new BigDecimal(cleanString);
            } catch (NumberFormatException e) {
                return BigDecimal.ZERO;
            }
        }
        
        /**
         * Calculate tax amount
         * @param amount base amount
         * @param taxRate tax rate as percentage (e.g., 15.00 for 15%)
         * @return tax amount
         */
        public BigDecimal calculateTax(BigDecimal amount, BigDecimal taxRate) {
            if (amount == null || taxRate == null) {
                return BigDecimal.ZERO;
            }
            return amount.multiply(taxRate).divide(new BigDecimal("100"), 2, BigDecimal.ROUND_HALF_UP);
        }
        
        /**
         * Calculate total with tax
         * @param amount base amount
         * @param taxRate tax rate as percentage
         * @return total amount including tax
         */
        public BigDecimal calculateTotalWithTax(BigDecimal amount, BigDecimal taxRate) {
            if (amount == null) {
                return BigDecimal.ZERO;
            }
            BigDecimal tax = calculateTax(amount, taxRate);
            return amount.add(tax);
        }
        
        /**
         * Calculate discount amount
         * @param amount original amount
         * @param discountRate discount rate as percentage
         * @return discount amount
         */
        public BigDecimal calculateDiscount(BigDecimal amount, BigDecimal discountRate) {
            return calculateTax(amount, discountRate); // Same calculation as tax
        }
        
        /**
         * Calculate final amount after discount
         * @param amount original amount
         * @param discountRate discount rate as percentage
         * @return final amount after discount
         */
        public BigDecimal calculateDiscountedAmount(BigDecimal amount, BigDecimal discountRate) {
            if (amount == null) {
                return BigDecimal.ZERO;
            }
            BigDecimal discount = calculateDiscount(amount, discountRate);
            return amount.subtract(discount);
        }
        
        /**
         * Validate amount for Sierra Leone context
         * @param amount amount to validate
         * @return true if valid
         */
        public boolean isValidAmount(BigDecimal amount) {
            if (amount == null) {
                return false;
            }
            
            // Must be non-negative
            if (amount.compareTo(BigDecimal.ZERO) < 0) {
                return false;
            }
            
            // Maximum reasonable amount (1 billion NLE)
            BigDecimal maxAmount = new BigDecimal("1000000000");
            if (amount.compareTo(maxAmount) > 0) {
                return false;
            }
            
            // Minimum amount (1 cent) if greater than zero
            BigDecimal minAmount = new BigDecimal("0.01");
            if (amount.compareTo(BigDecimal.ZERO) > 0 && amount.compareTo(minAmount) < 0) {
                return false;
            }
            
            return true;
        }
        
        /**
         * Round amount to 2 decimal places
         * @param amount amount to round
         * @return rounded amount
         */
        public BigDecimal roundAmount(BigDecimal amount) {
            if (amount == null) {
                return BigDecimal.ZERO;
            }
            return amount.setScale(2, BigDecimal.ROUND_HALF_UP);
        }
    }
    
    /**
     * Currency information for Sierra Leone
     */
    public static class CurrencyInfo {
        public static final String CODE = CURRENCY_CODE;
        public static final String SYMBOL = CURRENCY_SYMBOL;
        public static final String DISPLAY = CURRENCY_DISPLAY;
        public static final String NAME = "Sierra Leonean Leone";
        public static final String COUNTRY = "Sierra Leone";
        public static final String COUNTRY_CODE = "SL";
        public static final Locale LOCALE = SIERRA_LEONE_LOCALE;
    }
}