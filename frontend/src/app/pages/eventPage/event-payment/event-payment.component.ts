import { Component, OnInit  } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Events } from 'leaflet';
import { EventModel } from 'src/app/models/event';
import { EventsComponent } from '../events/events.component';

@Component({
  templateUrl: './event-payment.component.html',
  styleUrls: ['./event-payment.component.css']
})
export class EventPaymentComponent implements OnInit {
  
  public event: EventModel;

  constructor(private route: ActivatedRoute) {  
    const errorJson = '{ "title": "error", "description_html":"<p> Something went wrong, couldn\'t find Detail Page" }';
    this.event = JSON.parse(errorJson);
  }

  ngOnInit(): void {
      this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
  }
  
}
