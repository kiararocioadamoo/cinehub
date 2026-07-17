import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <div class="star-rating">
      @for (star of [1, 2, 3, 4, 5]; track star) {
        <button
          type="button"
          class="star"
          [class.filled]="star <= displayValue()"
          [disabled]="readonly()"
          (click)="rate.emit(star)"
          (mouseenter)="hovered = star"
          (mouseleave)="hovered = 0"
          [attr.aria-label]="'Puntuar ' + star + ' de 5'"
        >
          ★
        </button>
      }
    </div>
  `,
  styles: `
    .star-rating { display: inline-flex; gap: 3px; }
    .star {
      padding: 0;
      border: 0;
      background: none;
      color: var(--border);
      cursor: pointer;
      font-size: 1.45rem;
      line-height: 1;
    }
    .star.filled { color: var(--star); }
    .star:disabled { cursor: default; }
  `,
})
export class StarRatingComponent {
  value = input(0);
  readonly = input(false);
  rate = output<number>();
  hovered = 0;

  displayValue() {
    return this.readonly() ? this.value() : this.hovered || this.value();
  }
}
