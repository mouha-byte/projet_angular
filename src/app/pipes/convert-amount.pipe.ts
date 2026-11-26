import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyCode } from '../models/budget.model';

const SYMBOLS: Record<CurrencyCode, string> = {
  MAD: 'DH',
  EUR: '€',
  USD: '$',
};

/** Pipe personnalisé convertissant un montant en DH vers la devise sélectionnée. */
@Pipe({
  name: 'convertAmount',
  standalone: true,
})
export class ConvertAmountPipe implements PipeTransform {
  transform(amountInMad: number, currency: CurrencyCode, rates: Record<CurrencyCode, number>): string {
    const rate = rates[currency] ?? 1;
    const converted = amountInMad * rate;
    const formatted = converted.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${formatted} ${SYMBOLS[currency] ?? currency}`;
  }
}
