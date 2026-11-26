import { ConvertAmountPipe } from './convert-amount.pipe';

describe('ConvertAmountPipe', () => {
  const pipe = new ConvertAmountPipe();
  const rates = { MAD: 1, EUR: 0.1, USD: 0.12 };

  it('convertit et formate un montant selon la devise choisie', () => {
    expect(pipe.transform(100, 'MAD', rates)).toContain('DH');
    expect(pipe.transform(100, 'EUR', rates)).toContain('10,00 €');
    expect(pipe.transform(100, 'USD', rates)).toContain('12,00 $');
  });
});
