import { PaymentLabelPipe } from './payment-label.pipe';

describe('PaymentLabelPipe', () => {
  const pipe = new PaymentLabelPipe();

  it('convertit le code de paiement en libellé lisible', () => {
    expect(pipe.transform('carte')).toBe('Carte bancaire');
    expect(pipe.transform('especes')).toBe('Espèces');
    expect(pipe.transform('virement')).toBe('Virement');
  });
});
