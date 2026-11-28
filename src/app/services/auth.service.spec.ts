import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    localStorage.clear();
    httpMock.verify();
  });

  it('connecte un utilisateur valide et persiste la session', async () => {
    const loginPromise = firstValueFrom(service.login('sara@budgetzen.ma', '1234'));

    const req = httpMock.expectOne('http://localhost:3000/users?email=sara%40budgetzen.ma');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: '1', name: 'Sara', email: 'sara@budgetzen.ma', password: '1234' }]);

    const user = await loginPromise;
    expect(user.name).toBe('Sara');
    expect(service.currentUser?.id).toBe('1');
  });

  it('déconnecte proprement l’utilisateur', async () => {
    localStorage.setItem(
      'budgetzen_user',
      JSON.stringify({ id: '1', name: 'Sara', email: 'sara@budgetzen.ma' }),
    );
    service.logout();
    expect(service.currentUser).toBeNull();
  });
});
