import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DetailsService, EventModel } from 'src/app/services/details.service';
import { DateAdapter } from '@angular/material/core';
import { FilterBottomsheetComponent } from '../filter-bottomsheet/filter-bottomsheet.component';
import { MatBottomSheet} from '@angular/material/bottom-sheet';


@Component({
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css'],
})


export class EventsComponent implements OnInit {
  public events: EventModel[] = [];
  // Will have the standard sorting (alphabetically ascending), so
  // switching filters multiple times doesn't mess with the order
  public events_copy: EventModel[] = [];
  public current_events: EventModel[] = [];
  public finished_loading = false;
  public search = '';
  // public sort = [
  //   { label: 'Alphabetisch', ascending: false },
  //   { label: 'Preis', ascending: true },
  //   { label: 'Zeitpunkt', ascending: true },
  //   { label: 'Bewertungen', ascending: true }
  // ];
  // public selected_sorting = { ... this.sort[0] };
  public sort = ['Alphabetisch', 'Preis', 'Zeitpunkt', 'Bewertungen'];
  public sorting = 'Alphabetisch';
  private last_sorting = 'Alphabetisch';
  public ascending = true;
  min_price = 0.00;
  max_price = 0.00;
  selected_min_price = '0.00';
  selected_max_price = '0.00';
  min_date = new Date().toISOString().split('T')[0];
  max_date = new Date().toISOString().split('T')[0];
  selected_min_date = this.min_date;
  selected_max_date = this.max_date;
  public filter = [
    { label: 'Preis', from: 0, to: this.max_price },
    { label: 'Zeitraum', from: this.min_date, to: this.max_date }
  ];
  best_3_events!: EventModel[];
  bottomsheetref: any;

  constructor(public router: Router, public detailsService: DetailsService, private dateAdapter: DateAdapter<Date>,
    private _bottomSheet: MatBottomSheet) { }

  public ngOnInit(): void {
    this.dateAdapter.setLocale('de-DE');

    this.detailsService.retrieveEvents().subscribe({
      next: (serverInfo) => {
        this.events = serverInfo;
        this.events = this.events.sort((a, b) => a.title.localeCompare(b.title));
        this.events = this.events.filter(event => this.min_date <= event.end_date);
        this.min_price = this.events.sort((a, b) => a.price - b.price)[0].price;
        this.selected_min_price = this.formatPrice(this.min_price);
        this.max_price = this.events.sort((a, b) => b.price - a.price)[0].price;
        this.selected_max_price = this.formatPrice(this.max_price);
        this.min_date = this.events.sort((a, b) => a.start_date.localeCompare(b.start_date))[0].start_date;
        if (this.min_date < new Date().toISOString().split('T')[0])
          this.min_date = new Date().toISOString().split('T')[0];
        this.selected_min_date = this.min_date;
        this.max_date = this.events.sort((a, b) => b.end_date.localeCompare(a.end_date))[0].end_date;
        this.selected_max_date = this.max_date;
        this.events_copy = [...this.events];
        this.current_events = [...this.events];
        this.best_3_events = this.events.sort((a, b) => b.stars - a.stars).slice(0, 3);
        this.finished_loading = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public checkForBestEvent(event: EventModel): boolean {
    if (this.best_3_events !== null) return this.best_3_events.includes(event);
    else return false;
  }

  public currentEvent(date: string): boolean {
    return date <= this.min_date;
  }

  public formatPrice(value: number): string {
    const priceRegex = /^(\d+)?\.[0-9]$/;
    if (priceRegex.test(value.toString()))
      return value + '0€';
    if (Number.isInteger(value))
      return value + '.00€';
    return value + '€';
  }

  public updateEvents(sorting?: boolean): void {
    if (!sorting) {
      this.events = [...this.events_copy];

      this.events = this.events.filter(event =>
        Number(event.price) >= Number(this.selected_min_price.replace('€', ''))
        && Number(event.price) <= Number(this.selected_max_price.replace('€', '')));

      this.events = this.events.filter(event =>
        (new Date(this.selected_min_date) <= new Date(event.end_date) && new Date(event.start_date) <= new Date(this.selected_max_date))
        || this.isDatesEqual(new Date(this.selected_min_date), new Date(event.start_date)));

      const regex = new RegExp(this.search, 'i');
      this.events = this.events.filter(event => regex.test(event['title']));
    }

    if (sorting) {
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
        (this.ascending) ? this.events.sort((a, b) => a.start_date.localeCompare(b.start_date)) :
          this.events.sort((a, b) => b.start_date.localeCompare(a.start_date));
        break;
      case 'Bewertungen':
        (this.ascending) ? this.events.sort((a, b) => {
          if (a.stars === null)
            return 1;
          else if (b.stars === null)
            return -1;
          else
            return a.stars - b.stars;
        }) :
          this.events.sort((a, b) => b.stars - a.stars);
    }
    this.last_sorting = this.sorting;
    this.current_events = [... this.events];
  }


  public resetDate(): void {
    this.selected_min_date = this.min_date;
    this.selected_max_date = this.max_date;
  }

  public formatStars(stars: number): string {
    if (stars === null) return '';
    return (Math.round(stars * 10) / 10).toFixed(1);
  }

  public isDatesEqual(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  openBottomsheet(): void {
    this.bottomsheetref = this._bottomSheet.open(FilterBottomsheetComponent, {
      data: {'min_price': this.min_price, 'max_price': this.max_price, 'min_date': this.min_date, 
      'max_date': this.max_date, 'selected_min_price': this.selected_min_price, 'selected_max_price': this.selected_max_price,
      'selected_min_date': this.selected_min_date, 'selected_max_date': this.selected_max_date, 
      callback: this.receiveValueFromBottomSheet.bind(this), close: this.closeBottomsheet.bind(this)}});
  }

  receiveValueFromBottomSheet(value: any): void {
    // Empfangen des Werts vom Bottom Sheet
    this.selected_min_date = value.selected_min_date;
    this.selected_max_date = value.selected_max_date;
    this.selected_min_price = value.selected_min_price;
    this.selected_max_price = value.selected_max_price;
    this.updateEvents();
  }

  closeBottomsheet():void {
    this.bottomsheetref.dismiss();
  }
}