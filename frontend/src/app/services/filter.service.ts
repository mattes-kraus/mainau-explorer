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
      case 'Zeitpunkt':
        (this.ascending) ? this.events_copy.sort((a, b) => a.start_date.getTime() - b.start_date.getTime()) :
          this.events_copy.sort((a, b) => b.start_date.getTime() - a.start_date.getTime());
        break;
      case 'Bewertungen':
        this.events_copy.sort((a, b) => b.stars - a.stars);
    }
    this.last_sorting = this.sorting;
    this.changed[0] = (this.sorting !== 'Zeitpunkt' || !this.ascending);

    this.events.sort((a, b) => this.events_copy.indexOf(a) - this.events_copy.indexOf(b));
  }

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

  public formatPriceRange(): string {
    const formatted: string[] = [];
    this.price_range.forEach(price => formatted.push(this.detailService.formatPrice(price)));

    return (formatted[0] === formatted[1]) ?
      formatted[0] :
      formatted[0].replace('€', '') + '-' + formatted[1];
  }

  public formatDateRange(): string {
    if (this.date_range[1] !== null)
      this.last_dates = this.detailService.formatDateRange(this.date_range[0], this.date_range[1]);
    return this.last_dates;
  }

  public isDatesEqual(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }
}
