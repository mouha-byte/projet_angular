import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HighAmountDirective } from './high-amount.directive';

@Component({
  standalone: true,
  imports: [HighAmountDirective],
  template: `<div [appHighAmount]="amount">Dépense</div>`,
})
class HostComponent {
  amount = 750;
}

describe('HighAmountDirective', () => {
  it('applique un fond rose clair quand le montant atteint le seuil', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div') as HTMLElement;
    expect(div.style.borderLeft).toContain('4px solid');
    expect(div.style.backgroundColor).not.toBe('');
  });
});
