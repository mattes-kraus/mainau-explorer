import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DetailsService, EventModel } from 'src/app/services/details.service';

@Component({
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css']
})

export class EventsComponent implements OnInit {
  public sorted_events: EventModel[] = [];
  private events: EventModel[] = [];
  public today = new Date();
  public finished_loading = false;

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
}