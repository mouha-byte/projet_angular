import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { DateFilterModalComponent, DateFilterState } from './date-filter-modal.component';

describe('DateFilterModalComponent', () => {
  const initialState: DateFilterState = {
    mode: 'all',
    preset: 'all',
    month: '',
    from: '',
    to: '',
    sort: 'date_desc',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DateFilterModalComponent],
    }).compileComponents();
  });

  it('émet le filtre sélectionné lors du clic sur Appliquer', () => {
    const fixture = TestBed.createComponent(DateFilterModalComponent);
    const component = fixture.componentInstance;
    component.state = initialState;
    component.ngOnChanges();
    fixture.detectChanges();

    const applySpy = vi.spyOn(component.applied, 'emit');
    component.selectPreset('7d');
    component.draftSort.set('date_asc');
    component.apply();

    expect(applySpy).toHaveBeenCalledWith({
      mode: 'preset',
      preset: '7d',
      month: '',
      from: '',
      to: '',
      sort: 'date_asc',
    });
  });
});
