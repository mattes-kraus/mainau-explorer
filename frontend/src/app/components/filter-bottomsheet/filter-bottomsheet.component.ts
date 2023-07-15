import { Component, Inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { EventModel } from 'src/app/models/event';

@Component({
  selector: 'app-filter-bottomsheet',
  templateUrl: './filter-bottomsheet.component.html',
  styleUrls: ['./filter-bottomsheet.component.css']
})
export class FilterBottomSheetComponent {
  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: {
      events: EventModel[]
      sorting: string, ascending: boolean,
      min_price: number, max_price: number, selected_min_price: number, selected_max_price: number,
      min_date: Date, max_date: Date, selected_min_date: Date, selected_max_date: Date,
      callback: (value: any) => void, close: () => void
    }) { }

  events = this.data.events;
  events_copy = [...this.events];
  sort = ['Alphabetisch', 'Preis', 'Zeitpunkt', 'Bewertungen'];
  private last_sorting = 'Zeitpunkt';
  ascending = this.data.ascending;
  sorting = this.data.sorting;
  min_price = this.data.min_price;
  max_price = this.data.max_price;
  selected_min_price = this.data.selected_min_price;
  selected_max_price = this.data.selected_max_price;
  min_date = this.data.min_date;
  max_date = this.data.max_date;
  selected_min_date = this.data.selected_min_date;
  selected_max_date = this.data.selected_max_date;
  sliderActive = false;

  public formatPrice(value: number): string {
    const priceRegex = /^(\d+)?\.[0-9]$/;
    if (priceRegex.test(value.toString()))
      return value + '0€';
    if (Number.isInteger(value))
      return value + '.00€';
    return value + '€';
  }

  public isDatesEqual(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  public updateEvents(type: string): void {
    this.sliderActive = false;
    if (!this.selected_max_date)
      return;

    if (type === 'price' || type === 'date') {
      this.events = [...this.events_copy];

      this.events = this.events.filter(event =>
        Number(event.price) >= Number(this.selected_min_price)
        && Number(event.price) <= Number(this.selected_max_price));

      this.events = this.events.filter(event => this.selected_min_date <= event.end_date
        && event.start_date <= this.selected_max_date);
    }

    if (type === 'sorting') {
      console.log('hi');
      (this.last_sorting === this.sorting) ?
        this.ascending = !this.ascending :
        this.ascending = true;
    }

    switch (this.sorting) {
      case 'Alphabetisch':
        (this.ascending) ? this.events.sort((a, b) => a.title.localeCompare(b.title)) :
          this.events.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'Preis':
        (this.ascending) ? this.events.sort((a, b) => a.price - b.price) :
          this.events.sort((a, b) => b.price - a.price);
        break;
      case 'Zeitpunkt':
        (this.ascending) ? this.events.sort((a, b) => a.start_date.getTime() - b.start_date.getTime()) :
          this.events.sort((a, b) => b.start_date.getTime() - a.start_date.getTime());
        break;
      case 'Bewertungen':
        this.events.sort((a, b) => b.stars - a.stars);
    }
    this.last_sorting = this.sorting;

    if (type === 'price')
      this.priceChanged();
    if (type === 'date')
      this.dateChanged();
    if (type === 'sorting')
      this.sortingChanged();
  }

  public resetDate(): void {
    this.selected_min_date = this.min_date;
    this.selected_max_date = this.max_date;
    this.dateChanged();
  }

  protected priceChanged(): void {
    this.data.callback({
      'selected_min_price': this.selected_min_price,
      'selected_max_price': this.selected_max_price,
      'events': this.events
    });
  }

  protected dateChanged(): void {
    this.data.callback({
      'selected_min_date': this.selected_min_date,
      'selected_max_date': this.selected_max_date,
      'events': this.events
    });
  }

  protected sortingChanged(): void {
    console.log('hoi');
    this.data.callback({
      'sorting': this.sorting,
      'ascending': this.ascending,
      'events': this.events
    });
  }
}