import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventError, EventModel } from 'src/app/models/event';
import { EventService } from 'src/app/services/event.service';

@Component({
  templateUrl: './event-payment.component.html',
  styleUrls: ['./event-payment.component.css']
})
export class EventPaymentComponent implements OnInit {
  public event: EventModel;
  public isLoaded = false;

  constructor(private route: ActivatedRoute, private eventService: EventService, private router: Router) {
    this.event = EventError;
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.eventService.getEventInfo(this.event.id).subscribe({
      next: (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
        this.isLoaded = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  public filterTitle(title: string): string {
    if (title === undefined) return '';
    const regex = /\((.*?)\)/g;
    return title.replace(regex, '');
  }

  public goToBachelor(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment', 'bachelorcard']);
  }

  public goToHci(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment', 'hcipal']);
  }

  public goToSwp(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment', 'swpsafe']);
  }
}
