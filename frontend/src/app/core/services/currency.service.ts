import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CurrencyService {
  private readonly currencyCode = 'NLE';
  private readonly currencySymbol = 'Le';
  private readonly locale = 'en-SL'; // Sierra Leone English locale

  /**
   * Format amount as Sierra Leone Leones
   * @param amount - The amount to format
   * @param showSymbol - Whether to show the currency symbol
   * @returns Formatted currency string
   */
  formatCurrency(amount: number, showSymbol: boolean = true): string {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return showSymbol ? 'NLE 0.00' : '0.00';
    }

    // Format with proper thousands separators and 2 decimal places
    const formatted = new Intl.NumberFormat(this.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

    return showSymbol ? `${this.currencyCode} ${formatted}` : formatted;
  }

  /**
   * Format amount as compact currency (e.g., NLE 1.2K, NLE 1.5M)
   * @param amount - The amount to format
   * @returns Compact formatted currency string
   */
  formatCompactCurrency(amount: number): string {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return 'NLE 0';
    }

    const formatted = new Intl.NumberFormat(this.locale, {
      notation: 'compact',
      compactDisplay: 'short',
      maximumFractionDigits: 1,
    }).format(amount);

    return `${this.currencyCode} ${formatted}`;
  }

  /**
   * Parse currency string to number
   * @param currencyString - String like "NLE 1,234.56" or "1,234.56"
   * @returns Parsed number or 0 if invalid
   */
  parseCurrency(currencyString: string): number {
    if (!currencyString) return 0;
    
    // Remove currency code, symbols, and spaces
    const cleanString = currencyString
      .replace(/NLE|Le/g, '')
      .replace(/[^\d.,]/g, '')
      .trim();
    
    // Handle different decimal separators
    const normalizedString = cleanString.replace(/,/g, '');
    const parsed = parseFloat(normalizedString);
    
    return isNaN(parsed) ? 0 : parsed;
  }

  /**
   * Get currency information
   */
  getCurrencyInfo() {
    return {
      code: this.currencyCode,
      symbol: this.currencySymbol,
      name: 'Sierra Leonean Leone',
      locale: this.locale,
      country: 'Sierra Leone',
      countryCode: 'SL'
    };
  }

  /**
   * Calculate percentage of amount
   * @param amount - Base amount
   * @param percentage - Percentage to calculate
   * @returns Calculated amount
   */
  calculatePercentage(amount: number, percentage: number): number {
    return (amount * percentage) / 100;
  }

  /**
   * Calculate tax amount
   * @param amount - Base amount
   * @param taxRate - Tax rate as percentage (e.g., 15 for 15%)
   * @returns Tax amount
   */
  calculateTax(amount: number, taxRate: number): number {
    return this.calculatePercentage(amount, taxRate);
  }

  /**
   * Calculate total with tax
   * @param amount - Base amount
   * @param taxRate - Tax rate as percentage
   * @returns Total amount including tax
   */
  calculateTotalWithTax(amount: number, taxRate: number): number {
    return amount + this.calculateTax(amount, taxRate);
  }

  /**
   * Calculate discount amount
   * @param amount - Original amount
   * @param discountRate - Discount rate as percentage
   * @returns Discount amount
   */
  calculateDiscount(amount: number, discountRate: number): number {
    return this.calculatePercentage(amount, discountRate);
  }

  /**
   * Calculate final amount after discount
   * @param amount - Original amount
   * @param discountRate - Discount rate as percentage
   * @returns Final amount after discount
   */
  calculateDiscountedAmount(amount: number, discountRate: number): number {
    return amount - this.calculateDiscount(amount, discountRate);
  }

  /**
   * Validate if amount is valid for Sierra Leone context
   * @param amount - Amount to validate
   * @returns Validation result
   */
  validateAmount(amount: number): { isValid: boolean; message?: string } {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return { isValid: false, message: 'Amount must be a valid number' };
    }

    if (amount < 0) {
      return { isValid: false, message: 'Amount cannot be negative' };
    }

    // Maximum reasonable amount for Sierra Leone context (100 million NLE)
    if (amount > 100000000) {
      return { isValid: false, message: 'Amount exceeds maximum limit' };
    }

    // Minimum amount (1 cent)
    if (amount > 0 && amount < 0.01) {
      return { isValid: false, message: 'Amount too small (minimum NLE 0.01)' };
    }

    return { isValid: true };
  }
}