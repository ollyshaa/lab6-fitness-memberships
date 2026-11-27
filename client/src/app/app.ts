import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MembershipsApiService } from './memberships-api.service';
import { Membership, MembershipInput } from './membership';
import { MembershipFormComponent } from './membership-form';
import { MembershipItemComponent } from './membership-item';
import { apiError } from './api-error';

export type ActiveFilter = 'all' | 'active' | 'inactive';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MembershipFormComponent, MembershipItemComponent],
  templateUrl: './app.html'
})
export class App implements OnInit {
  private readonly api = inject(MembershipsApiService);

  readonly memberships = signal<Membership[]>([]);
  readonly pending = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly resetToken = signal(0);

  readonly query = signal('');
  readonly activeFilter = signal<ActiveFilter>('all');
  readonly sortByPriceAsc = signal(false);

  readonly visible = computed(() => {
    const q = this.query().trim().toLocaleLowerCase('uk-UA');
    const filter = this.activeFilter();

    let rows = this.memberships().filter(item => {
      const matchesName = !q || item.name.toLocaleLowerCase('uk-UA').includes(q);
      if (!matchesName) return false;

      if (filter === 'active') return item.isActive;
      if (filter === 'inactive') return !item.isActive;
      return true;
    });

    if (this.sortByPriceAsc()) {
      rows = [...rows].sort((a, b) => a.price - b.price);
    }

    return rows;
  });

  readonly averagePrice = computed<number | null>(() => {
    const rows = this.visible();
    if (rows.length === 0) {
      return null;
    }
    const totalCents = rows.reduce((sum, item) => sum + Math.round(item.price * 100), 0);
    return Math.round(totalCents / rows.length) / 100;
  });

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    if (this.pending()) return;
    this.pending.set(true);
    this.loading.set(true);
    this.error.set('');
    this.message.set('');

    try {
      const rows = await firstValueFrom(this.api.list());
      if (!Array.isArray(rows)) {
        throw new Error('API не повернуло масив абонементів.');
      }
      this.memberships.set(rows);
    } catch (err) {
      this.error.set(apiError(err));
    } finally {
      this.loading.set(false);
      this.pending.set(false);
    }
  }

  async add(input: MembershipInput): Promise<void> {
    if (this.pending()) return;
    this.pending.set(true);
    this.error.set('');
    this.message.set('');

    try {
      const created = await firstValueFrom(this.api.add(input));
      this.memberships.update(rows => [...rows, created]);
      this.resetToken.update(v => v + 1);
      this.message.set('Абонемент додано.');
    } catch (err) {
      this.error.set(apiError(err));
    } finally {
      this.pending.set(false);
    }
  }

  async remove(item: Membership): Promise<void> {
    if (this.pending() || !window.confirm(`Видалити абонемент «${item.name}»?`)) {
      return;
    }
    this.pending.set(true);
    this.error.set('');
    this.message.set('');

    try {
      await firstValueFrom(this.api.remove(item.id));
      this.memberships.update(rows => rows.filter(m => m.id !== item.id));
      this.message.set('Абонемент видалено.');
    } catch (err) {
      this.error.set(apiError(err));
    } finally {
      this.pending.set(false);
    }
  }

  onFilterChange(value: string): void {
    if (value === 'active' || value === 'inactive' || value === 'all') {
      this.activeFilter.set(value);
    }
  }

  formatMoney(amount: number): string {
    return amount.toLocaleString('uk-UA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
}
