import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EventModel } from 'src/app/models/event';
import { LocationsModel } from 'src/app/models/locations';
import { EventService } from 'src/app/services/event.service';
import { LocationService } from 'src/app/services/location.service';


@Component({
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css']
})
export class EventsComponent implements OnInit {

  public sorted_events: EventModel[] = [];
  public events: EventModel[] = [];
  public today: Date;

  constructor(private router: Router, private eventService: EventService, private locationService: LocationService) {
    this.today = new Date();

    const errEvent: EventModel = {
      id: -1, title: 'error', start_date: 'error', end_date: 'error', description: 'error',
      location: 'error', price: -1, picture: '', description_html: '<b> error </b>'
    };
    this.events.push(errEvent);
  }

  ngOnInit(): void {
    console.log('EventPage initialized');

    this.eventService.retrieveEvents().subscribe({
      // next: Der Wert kam erfolgreich an!
      next: (serverInfo) => {
        this.events = serverInfo;
        this.sorted_events = this.events;
      },
      error: (err) => {
        console.error(err);

      }
    });
  }

  public filterTitle(title: string): string {
    const regex = /\((.*?)\)/g;
    return title.replace(regex, '');
  }

  public changeEndDate(date: string, start: string): string {
    if (date === start) {
      return this.formatDate(start);
    }
    else {
      return this.formatDate(start) + ' - ' + this.formatDate(date);
    }
  }

  public formatDate(date: string): string {
    const originalDate = new Date(date);
    const formattedDate = originalDate.toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' });
    return formattedDate;
  }

  public upToDate(date: string): boolean {
    const temp = new Date(date);
    return this.today <= temp;
  }

  public goToDetail(event: EventModel): void {
    this.router.navigate(['events/event-details', event]);
  }

  public updateSortedEvents(searchString: string): void {
    this.sorted_events = [];
    const regex = new RegExp(searchString, 'gi');
    this.events.forEach(element => {
      if (regex.test(element['title'])) {
        this.sorted_events.push(element);
      }
    });
  }

  /**
   *   public changeDates(date: string):string {
   *   const regexFalseDate = /^\d{4}-\d{2}-\d{2}$/;
   *
   *   const match = date.match(regexFalseDate);
   *   
   *   return date.replace(regexFalseDate, '${match[3]}.${match[2]}.${match[1]}');
   * }
   */

}

