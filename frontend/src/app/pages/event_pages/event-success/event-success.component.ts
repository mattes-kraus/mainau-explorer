import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventError, EventModel } from 'src/app/models/event';
import { EventService } from 'src/app/services/event.service';

@Component({
  templateUrl: './event-success.component.html',
  styleUrls: ['./event-success.component.css']
})
export class EventSuccessComponent implements OnInit {
  public event: EventModel;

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
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
}