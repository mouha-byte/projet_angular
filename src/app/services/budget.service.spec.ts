import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { BudgetService } from './budget.service';

describe('BudgetService', () => {
  let service: BudgetService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: { currentUser: { id: '2', name: 'Youssef', email: 'youssef@budgetzen.ma' } },
        },
      ],
    });
    service = TestBed.inject(BudgetService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('charge le budget de l’utilisateur connecté et met à jour monthlyLimit$', async () => {
    const promise = firstValueFrom(service.loadBudget());

    const req = httpMock.expectOne('http://localhost:3000/budgets');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: '2', userId: '2', monthlyLimit: 7000 }]);

    await promise;
    const limit = await firstValueFrom(service.monthlyLimit$);
    expect(limit).toBe(7000);

    const patchPromise = firstValueFrom(service.updateMonthlyLimit(8500));
    const patchReq = httpMock.expectOne('http://localhost:3000/budgets/2');
    expect(patchReq.request.method).toBe('PATCH');
    patchReq.flush({ id: '2', userId: '2', monthlyLimit: 8500 });

    await patchPromise;
    expect(await firstValueFrom(service.monthlyLimit$)).toBe(8500);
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
