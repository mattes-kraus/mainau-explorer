import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DetailsService, EventModel } from 'src/app/services/details.service';

@Component({
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css'],
})

export class EventsComponent implements OnInit {
  public sorted_events: EventModel[] = [];
  private events: EventModel[] = [];
  public today = new Date();
  public finished_loading = false;
  public buttons = [
    { label: 'Alphabetisch', selected: false, up: false },
    { label: 'Preis', selected: false, up: false },
    { label: 'Zeitpunkt', selected: false, up: false },
    { label: 'Bewertungen', selected: false, up: false }];
  public buttons_copy = this.buttons;
  public sort = false;
  public filter = false;
  public selected = false;

  constructor(private router: Router, public detailsService: DetailsService) { }

  public ngOnInit(): void {
    this.detailsService.retrieveEvents().subscribe({
      // next: Der Wert kam erfolgreich an!
      next: (serverInfo) => {
        this.events = serverInfo;
        this.sorted_events = this.events;
        this.finished_loading = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public upToDate(date: string): boolean {
    const temp = new Date(date);
    return this.today <= temp;
  }

  public goToDetail(event: EventModel): void {
    this.router.navigate(['events', event.id]);
  }

  public updateSortedEvents(searchString: string): void {
    this.sorted_events = [];
    const regex = new RegExp(searchString, 'i');
    this.events.forEach(element => {
      if (regex.test(element['title'])) {
        this.sorted_events.push(element);
      }
    });
  }


  public openSort(): void {
    this.sort = true;
  }

  public changeSort(button: { label: string, selected: boolean, up: boolean }): void {
    this.buttons.forEach(button => {
      button.selected = false;
    });
    button.selected = true;
    button.up = !button.up;
    this.selected = true;
  }

  public stopSelection(): void {
    this.buttons = this.buttons_copy;
    this.sort = this.filter = false;
  }

  public saveSelection(): void {
    const selected = this.buttons.filter(d => d.selected === true)[0];
    const label = selected.label;
    const up = selected.up;

  }

  public openFilter(): void {
    this.filter = true;
  }

  public changeFilter(): void {
    console.log('hi');
  }
}


// public translateError(message: string): string {
//   switch (message) {
//     case 'Only german payments are accepted.':
//       return 'Nur deutsche Zahlungsanbieter sind möglich.';
//     case 'Invalid data':
//       return 'Daten nicht valide.';
//     case 'Not enough balance on account':
//       return 'Nicht genug Guthaben vorhanden.';
//     case 'Bachelorcard is expired':
//       return 'Bachelorcard ist abgelaufen.';
//     default:
//       return message;
//   }