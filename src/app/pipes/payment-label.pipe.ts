import { Pipe, PipeTransform } from '@angular/core';
import { PaymentMethod } from '../models/expense.model';

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  carte: 'Carte bancaire',
  especes: 'Espèces',
  virement: 'Virement',
};

/** Pipe personnalisé affichant le libellé complet du mode de paiement. */
@Pipe({
  name: 'paymentLabel',
  standalone: true,
})
export class PaymentLabelPipe implements PipeTransform {
  transform(method: PaymentMethod): string {
    return PAYMENT_LABELS[method] ?? method;
  }
}
