import { Component, OnInit  } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventModel } from 'src/app/models/event';

@Component({
  templateUrl: './event-details.component.html',
  styleUrls: ['./event-details.component.css']
})
export class EventDetailsComponent implements OnInit {
  public event: EventModel;
  

  constructor(private route: ActivatedRoute, private router:Router) {  
    const errorJson = '{ "title": "error", "description_html":"<p> Something went wrong, couldn\'t find Detail Page" }';
    this.event = JSON.parse(errorJson);
  }

  ngOnInit(): void {
      this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
  }

  goToPayment(event:EventModel):void{
    this.router.navigate(['events/event-payment', event]);
  }
}
