import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DetailsService, EventModel } from 'src/app/services/details.service';
import { DateAdapter } from '@angular/material/core';
import { FilterBottomSheetComponent } from 'src/app/components/filter-bottomsheet/filter-bottomsheet.component';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { faStar } from '@fortawesome/free-solid-svg-icons';

@Component({
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css'],
})


export class EventsComponent implements OnInit {
  public faStar = faStar;
  public events: EventModel[] = [];
  public copy_events: EventModel[] = [];
  public current_events: EventModel[] = [];
  public finished_loading = false;
  public search = '';
  public sort = ['Alphabetisch', 'Preis', 'Zeitpunkt', 'Bewertungen'];
  public sorting = 'Zeitpunkt';
  private last_sorting = 'Zeitpunkt';
  public ascending = true;
  min_price = 0.00;
  max_price = 0.00;
  selected_min_price = 0.00;
  selected_max_price = 0.00;
  today = new Date();
  min_date = this.today;
  max_date = this.today;
  selected_min_date = this.min_date;
  selected_max_date = this.max_date;
  best_3_events!: EventModel[];

  constructor(public router: Router, public detailsService: DetailsService, private dateAdapter: DateAdapter<Date>,
    private bottomSheet: MatBottomSheet) { }

  public ngOnInit(): void {
    this.dateAdapter.setLocale('de-DE');

    this.detailsService.retrieveEvents().subscribe({
      next: (serverInfo) => {
        this.events = serverInfo;
        this.events.map(event => {
          event.start_date = this.formatDate(new Date(event.start_date));
          event.end_date = this.formatDate(new Date(event.end_date));
        });
        this.events = this.events.sort((a, b) => a.start_date.getTime() - b.start_date.getTime());
        this.events = this.events.filter(event => this.min_date <= event.end_date);
        this.copy_events = [...this.events];
        this.current_events = [...this.events];
        this.min_date = this.events[0].start_date;
        if (this.min_date < this.formatDate(this.today))
          this.min_date = this.formatDate(this.today);
        this.selected_min_date = this.min_date;
        this.max_date = [...this.events].sort((a, b) => b.end_date.getTime() - a.end_date.getTime())[0].end_date;
        this.selected_max_date = this.max_date;
        this.min_price = Math.floor([...this.events].sort((a, b) => a.price - b.price)[0].price);
        this.selected_min_price = this.min_price;
        this.max_price = Math.ceil([...this.events].sort((a, b) => b.price - a.price)[0].price);
        this.selected_max_price = this.max_price;
        this.best_3_events = [...this.events].sort((a, b) => b.stars - a.stars).slice(0, 3);
        this.finished_loading = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public formatDate(date: Date): Date {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    return new Date(year, month, day, 0, 0, 0, 0);
  }

  public checkForBestEvent(event: EventModel): boolean {
    if (this.best_3_events !== null) return this.best_3_events.includes(event);
    else return false;
  }

  public formatPrice(value: number): string {
    const priceRegex = /^(\d+)?\.[0-9]$/;
    if (priceRegex.test(value.toString()))
      return value + '0€';
    if (Number.isInteger(value))
      return value + '.00€';
    return value + '€';
  }

  public updateEvents(): void {
    const regex = new RegExp(this.search, 'i');
    this.current_events = [...this.events].filter(event => regex.test(event['title']));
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
    this.bottomSheet.open(FilterBottomSheetComponent, {
      data: {
        'events': this.copy_events,
        'sorting': this.sorting, 'ascending': this.ascending,
        'min_price': this.min_price, 'max_price': this.max_price, 'selected_min_price': this.selected_min_price, 'selected_max_price': this.selected_max_price,
        'min_date': this.min_date, 'max_date': this.max_date, 'selected_min_date': this.selected_min_date, 'selected_max_date': this.selected_max_date,
        callback: this.receiveValueFromBottomSheet.bind(this), close: this.closeBottomsheet.bind(this)
      }
    });
  }

  receiveValueFromBottomSheet(value: any): void {
    // Empfangen des Werts vom Bottom Sheet
    this.events = value.events;
    this.updateEvents();
    if (value.sorting) {
      this.sorting = value.sorting;
      this.ascending = value.ascending;
      console.log(this.sorting);
      console.log(this.ascending);
    }
    if (value.selected_min_date) {
      this.selected_min_date = value.selected_min_date;
      this.selected_max_date = value.selected_max_date;
    }
    if (value.selected_min_price) {
      this.selected_min_price = value.selected_min_price;
      this.selected_max_price = value.selected_max_price;
    }
  }

  closeBottomsheet(): void {
    this.bottomSheet.dismiss();
  }
}