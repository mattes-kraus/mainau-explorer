import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DetailsService, EventModel } from 'src/app/services/details.service';
import { DateAdapter } from '@angular/material/core';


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
  public sort = [
    { label: 'Alphabetisch', ascending: false },
    { label: 'Preis', ascending: true },
    { label: 'Zeitpunkt', ascending: true },
    // { label: 'Bewertungen', ascending: true }
  ];
  public selected_sorting = { ... this.sort[0] };
  min_price = 0.00;
  max_price = 0.00;
  selected_min_price = 0;
  selected_max_price = 0;
  min_date = new Date().toISOString().split('T')[0];
  max_date = new Date().toISOString().split('T')[0];
  selected_min_date = this.min_date;
  selected_max_date = this.max_date;


  public filter = [
    { label: 'Preis', from: 0, to: this.max_price },
    { label: 'Zeitraum', from: this.min_date, to: this.max_date }
  ];

  public todo = 'TODO';


  constructor(public router: Router, public detailsService: DetailsService, private dateAdapter: DateAdapter<Date>) { }

  public ngOnInit(): void {
    this.dateAdapter.setLocale('de-DE');

    this.detailsService.retrieveEvents().subscribe({
      next: (serverInfo) => {
        this.events = serverInfo;
        this.events.sort((a, b) => a.title.localeCompare(b.title));
        this.min_price = this.events.sort((a, b) => a.price - b.price)[0].price;
        this.max_price = this.events.sort((a, b) => b.price - a.price)[0].price;
        this.max_date = this.events.sort((a, b) => b.end_date.localeCompare(a.end_date))[0].end_date;
        console.log(this.min_date);
        console.log(this.max_date);
        this.events_copy = [...this.events];
        this.current_events = [...this.events];
        this.finished_loading = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public upToDate(date: string): boolean {
    return this.min_date <= date || false;
  }

  public currentEvent(date: string): boolean {
    return date <= this.min_date;
  }

  public changeFilter(): void {
    console.log('hi');
  }

  public changeSort(selected_sorting: { label: string, ascending: boolean }): void {
    this.events = [...this.events_copy];
    switch (selected_sorting.label) {
      case 'Alphabetisch':
        (selected_sorting.ascending) ? this.events.sort((a, b) => a.title.localeCompare(b.title)) :
          this.events.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'Preis':
        (selected_sorting.ascending) ? this.events.sort((a, b) => a.price - b.price) :
          this.events.sort((a, b) => b.price - a.price);
        break;
      case 'Zeitpunkt':
        (selected_sorting.ascending) ? this.events.sort((a, b) => a.start_date.localeCompare(b.start_date)) :
          this.events.sort((a, b) => b.start_date.localeCompare(a.start_date));
        break;
      // Doesn't exist yet
      case 'Bewertungen':
        (selected_sorting.ascending) ? this.events.sort((a, b) => a.price - b.price) :
          this.events.sort((a, b) => b.price - a.price);
    }
    this.sort.forEach(option => {
      (option.label === selected_sorting.label) ?
        option.ascending = !option.ascending :
        option.ascending = true;
    });
    this.current_events = this.events;
    this.selected_sorting = { ...selected_sorting };
    this.updateEvents();
  }

  public updateEvents(): void {
    const regex = new RegExp(this.search, 'i');
    this.current_events = this.events.filter(event => regex.test(event['title']));
  }

  public formatStars(stars: number): string {
    if (stars=== null) return '';
    return (Math.round(stars * 10)/10).toFixed(1);
  }
}