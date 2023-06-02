import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventModel } from 'src/app/models/event';
import { EventService } from 'src/app/services/event.service';

@Component({
  templateUrl: './event-payment.component.html',
  styleUrls: ['./event-payment.component.css']
})
export class EventPaymentComponent implements OnInit {
  public event: EventModel;

  constructor(private route: ActivatedRoute, private eventService: EventService, private router: Router) {
    const errorJson = '{ "title": "error", "description_html":"<p> Something went wrong, couldn\'t find Detail Page" }';
    this.event = JSON.parse(errorJson);
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.eventService.getEventInfo(this.event.id).subscribe({
      next: (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
  

  public goToDetail(event: EventModel): void {
    this.router.navigate(['events', event.id]);
  }

  public goToBachelor(event: EventModel): void {
    this.router.navigate(['events', event.id,'payment','bachelorcard']);
  }

  public goToHci(event: EventModel): void {
    this.router.navigate(['events', event.id,'payment','hcipal']);
  }

  public goToSwp(event: EventModel): void {
    this.router.navigate(['events', event.id,'payment','swpsafe']);
  }

}
