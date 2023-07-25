import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DetailsService, EventModel } from 'src/app/services/details.service';
import { DateAdapter } from '@angular/material/core';
import { FilterBottomSheetComponent } from 'src/app/components/filter-bottomsheet/filter-bottomsheet.component';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { faStar } from '@fortawesome/free-solid-svg-icons';
import { FilterService } from 'src/app/services/filter.service';
import { PaymentService } from 'src/app/services/payment.service';

@Component({
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css'],
})

export class EventsComponent implements OnInit {
  public star = faStar;
  public today = new Date();
  public search = '';
  public events: EventModel[] = [];
  best: EventModel[] = [];
  options = ['sorting', 'price', 'date'];
  selected_options: string[] = [];
  public finished_loading = false;
  sorting = 'Datum';
  ascending = false;

  constructor(public router: Router, public detailsService: DetailsService, private dateAdapter: DateAdapter<Date>,
    public filter: FilterService, private bottomSheet: MatBottomSheet, private payment: PaymentService) { }

  public ngOnInit(): void {
    this.dateAdapter.setLocale('de-DE');

    this.detailsService.retrieveEvents().subscribe({
      next: (serverInfo) => {
        this.events = serverInfo;
        this.events.map(event => {
          event.price = Number(event.price);
          event.start_date = this.formatDate(new Date(event.start_date));
          event.end_date = this.formatDate(new Date(event.end_date));
        });
        // this.events = this.events.sort((a, b) => a.start_date.getTime() - b.start_date.getTime());
        this.events = this.events.filter(event => this.today <= event.end_date);
        this.setVars();
        this.payment.amount = [0, 0, 0, 0, 0];
        this.finished_loading = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public setVars(): void {
    let min_price = Number(this.events[0].price);
    let max_price = 0.00;
    let min_date = this.events[0].start_date;
    let max_date = this.today;

    this.filter.events_copy = [...this.events];
    this.filter.events = [...this.events];

    this.filter.last_sorting = this.sorting;
    this.filter.sorting = this.sorting;
    this.filter.ascending = this.ascending;
    this.filter.changeSort();
    this.searchEvents();

    this.events.forEach(event => {
      if (event.price < min_price)
        min_price = event.price;
      if (event.price > max_price)
        max_price = event.price;

      if (event.start_date < min_date)
        min_date = event.start_date;
      if (event.end_date > max_date)
        max_date = event.end_date;

      if (event.stars !== null && (this.best.length < 3 || event.stars > this.best[2].stars)) {
        if (this.best.length >= 3)
          this.best.pop();
        this.best.push(event);
        this.best.sort((a, b) => b.stars - a.stars);
      }
    });

    this.filter.original_price_range = [min_price, max_price];
    this.filter.price_range = [min_price, max_price];

    if (min_date < this.today)
      min_date = this.today;
    this.filter.original_date_range = [min_date, max_date];
    this.filter.date_range = [min_date, max_date];
  }

  public formatDate(date: Date): Date {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    return new Date(year, month, day, 0, 0, 0, 0);
  }

  public checkForBestEvent(event: EventModel): boolean {
    if (this.best.length !== 0)
      return this.best.includes(event);
    else
      return false;
  }

  public searchEvents(): void {
    const regex = new RegExp(this.search, 'i');
    this.events = [...this.filter.events].filter(event => regex.test(event['title']));
  }

  public formatStars(stars: number): string {
    if (stars === null) return '';
    return (Math.round(stars * 10) / 10).toFixed(1);
  }

  openBottomsheet(): void {
    this.bottomSheet.open(FilterBottomSheetComponent, {
      data: {
        callback: this.receiveValueFromBottomSheet.bind(this), close: this.closeBottomsheet.bind(this)
      }
    });
  }

  receiveValueFromBottomSheet(type: string): void {
    let changed = false;
    switch (type) {
      case 'sorting':
        this.filter.changeSort();
        changed = this.filter.changed[0];
        break;
      case 'price':
        this.filter.changePrice();
        changed = this.filter.changed[1];
        break;
      case 'date':
        this.filter.changeDate();
        changed = this.filter.changed[2];
        break;
      case 'reset':
        type = 'date';
        this.filter.date_range = [...this.filter.original_date_range];
        this.filter.changeDate();
    }

    this.searchEvents();

    if (!this.selected_options.includes(type) && changed)
      this.selected_options.push(type);

    else if (this.selected_options.includes(type) && !changed)
      this.selected_options.splice(this.selected_options.indexOf(type), 1);
  }

  closeBottomsheet(): void {
    this.bottomSheet.dismiss();
  }

  remove(option: string): void {
    switch (option) {
      case 'sorting':
        this.filter.sorting = this.sorting;
        this.filter.ascending = this.ascending;
        this.filter.changeSort();
        break;
      case 'price':
        this.filter.price_range = [...this.filter.original_price_range];
        this.filter.changePrice();
        break;
      case 'date':
        this.filter.date_range = [...this.filter.original_date_range];
        this.filter.changeDate();
    }

    this.searchEvents();

    const index = this.selected_options.indexOf(option);
    if (index >= 0) {
      this.selected_options.splice(index, 1);
    }
  }
}