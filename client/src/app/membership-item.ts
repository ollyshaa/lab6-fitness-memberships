import { Component, computed, input, output } from '@angular/core';
import { Membership } from './membership';

@Component({
  selector: 'app-membership-item',
  standalone: true,
  template: `
    <article>
      <div class="card-body">
        <div class="card-top">
          <strong>{{ membership().name }}</strong>
          <span class="badge" [class.badge-inactive]="!membership().isActive">
            {{ membership().isActive ? 'Активний' : 'Неактивний' }}
          </span>
        </div>
        <p><strong>Вид тренувань:</strong> {{ membership().trainingType }}</p>
        <p><strong>Тривалість:</strong> {{ membership().durationDays }} дн.</p>
        <p><strong>Ліміт відвідувань:</strong> {{ membership().visitLimit }} відв.</p>
        <p><strong>Ціна:</strong> {{ formatMoney(membership().price) }} грн</p>
        <p><strong>Вартість 1 відвідування:</strong> {{ formatMoney(singleVisitCost()) }} грн</p>
      </div>
      <button
        type="button"
        [disabled]="disabled()"
        [attr.aria-label]="'Видалити ' + membership().name"
        (click)="removed.emit(membership())"
      >
        Видалити
      </button>
    </article>
  `
})
export class MembershipItemComponent {
  readonly membership = input.required<Membership>();
  readonly disabled = input(false);
  readonly removed = output<Membership>();

  readonly singleVisitCost = computed(() => {
    const item = this.membership();
    if (!item.visitLimit || item.visitLimit <= 0) {
      return 0;
    }
    const priceCents = Math.round(item.price * 100);
    return Math.round(priceCents / item.visitLimit) / 100;
  });

  formatMoney(amount: number): string {
    return amount.toLocaleString('uk-UA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
}
