import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
    }).compileComponents();
  });

  it('affiche le titre et émet confirmed ou cancelled', () => {
    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    const component = fixture.componentInstance;
    component.title = 'Supprimer ?';
    component.message = 'Action irréversible.';
    fixture.detectChanges();

    const confirmSpy = vi.spyOn(component.confirmed, 'emit');
    const cancelSpy = vi.spyOn(component.cancelled, 'emit');

    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[0].click();
    buttons[1].click();

    expect(cancelSpy).toHaveBeenCalled();
    expect(confirmSpy).toHaveBeenCalled();
  });
});
