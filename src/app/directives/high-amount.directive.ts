import { Directive, ElementRef, Input, OnChanges, Renderer2, inject } from '@angular/core';

/**
 * Directive personnalisée qui met visuellement en avant une dépense élevée
 * lorsque son montant atteint le seuil configuré (par défaut 500 DH).
 */
@Directive({
  selector: '[appHighAmount]',
  standalone: true,
})
export class HighAmountDirective implements OnChanges {
  @Input() appHighAmount = 0;
  @Input() threshold = 500;

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  ngOnChanges(): void {
    if (this.appHighAmount >= this.threshold) {
      this.renderer.setStyle(this.el.nativeElement, 'border-left', '4px solid #e11d48');
      this.renderer.setStyle(this.el.nativeElement, 'background-color', '#fff1f2');
    } else {
      this.renderer.setStyle(this.el.nativeElement, 'border-left', '4px solid #0d9488');
      this.renderer.removeStyle(this.el.nativeElement, 'background-color');
    }
  }
}
