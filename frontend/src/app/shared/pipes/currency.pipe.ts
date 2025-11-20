import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyService } from '../../core/services/currency.service';

@Pipe({
  name: 'nleCurrency',
  standalone: true
})
export class NleCurrencyPipe implements PipeTransform {
  constructor(private currencyService: CurrencyService) {}

  transform(
    value: number | string | null | undefined,
    format: 'full' | 'compact' | 'number' = 'full'
  ): string {
    const numericValue = typeof value === 'string' 
      ? this.currencyService.parseCurrency(value)
      : (value ?? 0);

    switch (format) {
      case 'compact':
        return this.currencyService.formatCompactCurrency(numericValue);
      case 'number':
        return this.currencyService.formatCurrency(numericValue, false);
      case 'full':
      default:
        return this.currencyService.formatCurrency(numericValue, true);
    }
  }
}

@Pipe({
  name: 'nleDiscount',
  standalone: true
})
export class NleDiscountPipe implements PipeTransform {
  constructor(private currencyService: CurrencyService) {}

  transform(
    originalAmount: number,
    discountRate: number,
    showOriginal: boolean = false
  ): string {
    const discountedAmount = this.currencyService.calculateDiscountedAmount(originalAmount, discountRate);
    const formatted = this.currencyService.formatCurrency(discountedAmount);
    
    if (showOriginal && discountRate > 0) {
      const originalFormatted = this.currencyService.formatCurrency(originalAmount);
      return `${formatted} (was ${originalFormatted})`;
    }
    
    return formatted;
  }
}

@Pipe({
  name: 'nleTax',
  standalone: true
})
export class NleTaxPipe implements PipeTransform {
  constructor(private currencyService: CurrencyService) {}

  transform(
    amount: number,
    taxRate: number,
    showBreakdown: boolean = false
  ): string {
    const totalWithTax = this.currencyService.calculateTotalWithTax(amount, taxRate);
    const formatted = this.currencyService.formatCurrency(totalWithTax);
    
    if (showBreakdown && taxRate > 0) {
      const taxAmount = this.currencyService.calculateTax(amount, taxRate);
      const baseFormatted = this.currencyService.formatCurrency(amount);
      const taxFormatted = this.currencyService.formatCurrency(taxAmount);
      return `${formatted} (${baseFormatted} + ${taxFormatted} tax)`;
    }
    
    return formatted;
  }
}