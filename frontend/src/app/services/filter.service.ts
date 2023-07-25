import { Injectable } from '@angular/core';
import { EventModel } from '../models/event';
import { DetailsService } from './details.service';

@Injectable({
  providedIn: 'root'
})

export class FilterService {
  today = new Date();
  events_copy: EventModel[] = [];
  events: EventModel[] = [];
  last_sorting = '';
  sorting = '';
  ascending = true;
  original_price_range = [0, 0];
  price_range = [0, 0];
  original_date_range = [this.today, this.today];
  date_range = [this.today, this.today];
  changed = [false, false, false];
  changing = false;
  last_dates = '';

  constructor(private detailService: DetailsService) { }

  /**
   * Here the events are sorted depending on the chosen sorting
   * and if it is ascending or descending
   */
  public changeSort(): void {
    (this.last_sorting === this.sorting) ?
      this.ascending = !this.ascending :
      this.ascending = true;

    switch (this.sorting) {
      case 'Alphabetisch':
        (this.ascending) ? this.events_copy.sort((a, b) => a.title.localeCompare(b.title)) :
          this.events_copy.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'Preis':
        (this.ascending) ? this.events_copy.sort((a, b) => a.price - b.price) :
          this.events_copy.sort((a, b) => b.price - a.price);
        break;
      case 'Datum':
        (this.ascending) ? this.events_copy.sort((a, b) => a.start_date.getTime() - b.start_date.getTime()) :
          this.events_copy.sort((a, b) => b.start_date.getTime() - a.start_date.getTime());
        break;
      case 'Bewertungen':
        this.events_copy.sort((a, b) => b.stars - a.stars);
    }
    this.last_sorting = this.sorting;
    this.changed[0] = (this.sorting !== 'Datum' || !this.ascending);

    this.events.sort((a, b) => this.events_copy.indexOf(a) - this.events_copy.indexOf(b));
  }

  /**
   * Filters out event that aren't in the selected price range, then
   * date is also checked to combine the filters (changed array is used to avoid looping)
   */
  public changePrice(): void {
    if (!this.changing) {
      this.changing = true;
      this.events = [...this.events_copy].filter(event =>
        Number(event.price) >= Number(this.price_range[0])
        && Number(event.price) <= Number(this.price_range[1]));

      this.changed[1] = this.original_price_range[0] !== this.price_range[0] ||
        this.original_price_range[1] !== this.price_range[1];

      if (this.changed[2])
        this.changeDate();
    }

    else {
      this.events = [...this.events].filter(event =>
        Number(event.price) >= Number(this.price_range[0])
        && Number(event.price) <= Number(this.price_range[1]));

      this.changed[1] = this.original_price_range[0] !== this.price_range[0] ||
        this.original_price_range[1] !== this.price_range[1];
    }
    this.changing = false;
  }

  /**
 * Filters out event that aren't in the selected date range, then
 * price is also checked to combine the filters (changed array is used to avoid looping)
 */
  public changeDate(): void {
    if (!this.changing) {
      this.changing = true;
      this.events = [...this.events_copy].filter(event => this.date_range[0] <= event.end_date
        && event.start_date <= this.date_range[1]);

      this.changed[2] = this.original_date_range[0] !== this.date_range[0] ||
        this.original_date_range[1] !== this.date_range[1];

      this.changing = true;
      if (this.changed[1])
        this.changePrice();
    }
    else {
      this.events = [...this.events].filter(event => this.date_range[0] <= event.end_date
        && event.start_date <= this.date_range[1]);

      this.changed[2] = this.original_date_range[0] !== this.date_range[0] ||
        this.original_date_range[1] !== this.date_range[1];
    }
    this.changing = false;
  }

  /**
 * Price range is compressed to avoid cluttering with the chips
 * If there is only one price selected, just that is shown
 * If there are two selected only the last price gets the euro symbol
 */
  public formatPriceRange(): string {
    const formatted: string[] = [];
    this.price_range.forEach(price => formatted.push(this.detailService.formatPrice(price)));

    return (formatted[0] === formatted[1]) ?
      formatted[0].replace('.00', '') :
      formatted[0].replace('.00€', '') + '-' + formatted[1].replace('.00', '');
  }

  /**
   * 
   * Date range visual is more compressed for the chips to avoid cluttering (2 digit)
   */
  public formatDate(date: Date): string {
    return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' });
  }

  public formatDateRange(): string {
    if (this.date_range[1] === null)
      return this.last_dates;
    const start_parts = this.formatDate(this.date_range[0]).split('.');
    const end_parts = this.formatDate(this.date_range[1]).split('.');
    if (start_parts[2] !== end_parts[2])
      return start_parts.join('.') + ' - ' + end_parts.join('.');
    if (start_parts[1] !== end_parts[1])
      return start_parts.slice(0, 2).join('.') + ' - ' + end_parts.join('.');
    if (start_parts[0] !== end_parts[0])
      return start_parts.slice(0, 1) + ' - ' + end_parts.join('.');
    return end_parts.join('.');
  }
}