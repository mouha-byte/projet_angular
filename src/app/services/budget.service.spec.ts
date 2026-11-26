import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { BudgetService } from './budget.service';

describe('BudgetService', () => {
  let service: BudgetService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BudgetService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('charge le budget mensuel depuis JSON Server et met à jour monthlyLimit$', async () => {
    const promise = firstValueFrom(service.loadBudget());

    const req = httpMock.expectOne('http://localhost:3000/budgets/1');
    expect(req.request.method).toBe('GET');
    req.flush({ id: '1', monthlyLimit: 7000 });

    await promise;
    const limit = await firstValueFrom(service.monthlyLimit$);
    expect(limit).toBe(7000);
  });

  it('met à jour le plafond via PATCH sur JSON Server', async () => {
    const promise = firstValueFrom(service.updateMonthlyLimit(8000));

    const req = httpMock.expectOne('http://localhost:3000/budgets/1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ monthlyLimit: 8000 });
    req.flush({ id: '1', monthlyLimit: 8000 });

    await promise;
    const limit = await firstValueFrom(service.monthlyLimit$);
    expect(limit).toBe(8000);
  });

  it('récupère les taux de change depuis l’API publique externe', async () => {
    const promise = firstValueFrom(service.loadExchangeRates());

    const req = httpMock.expectOne('https://open.er-api.com/v6/latest/MAD');
    expect(req.request.method).toBe('GET');
    req.flush({ result: 'success', rates: { EUR: 0.095, USD: 0.102 } });

    const rates = await promise;
    expect(rates.EUR).toBe(0.095);
    expect(rates.USD).toBe(0.102);
  });
});
