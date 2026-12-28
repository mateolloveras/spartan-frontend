import { Component, computed, input, output } from '@angular/core';
import { SgIcon } from '../icon/icon';
import { pageWindow, totalPagesOf } from './page-window';

/** Textos ya traducidos por quien consume. */
export interface SgPaginationLabels {
  readonly navigation: string;
  readonly previous: string;
  readonly next: string;
  readonly summary?: string;
}

const PAGE_BASE =
  'flex h-10 w-10 items-center justify-center border font-label text-body-md rounded-control ' +
  'cursor-pointer transition-colors disabled:opacity-50 disabled:pointer-events-none ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-inlay';

@Component({
  selector: 'sg-pagination',
  imports: [SgIcon],
  templateUrl: './pagination.html',
  host: { class: 'block' },
})
export class SgPagination {
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly totalCount = input.required<number>();
  readonly labels = input.required<SgPaginationLabels>();
  readonly pageChange = output<number>();

  protected readonly totalPages = computed(() => totalPagesOf(this.totalCount(), this.pageSize()));
  protected readonly current = computed(() =>
    Math.min(Math.max(this.page(), 1), this.totalPages()),
  );
  protected readonly items = computed(() => pageWindow(this.current(), this.totalPages()));

  protected readonly idleClass = `${PAGE_BASE} border-outline-variant text-on-surface-variant hover:bg-surface-bright`;
  protected readonly currentClass = `${PAGE_BASE} border-primary bg-primary-container text-on-primary-container`;

  protected go(page: number): void {
    if (page !== this.current()) this.pageChange.emit(page);
  }
}
