import { Component, OnInit  } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  templateUrl: './event-details.component.html',
  styleUrls: ['./event-details.component.css']
})
export class EventDetailsComponent implements OnInit {
  event: any;

  constructor(private route: ActivatedRoute) { }

  ngOnInit(): void {
      this.route.params.subscribe(params => {
      this.event = params;
    });
  }

}
