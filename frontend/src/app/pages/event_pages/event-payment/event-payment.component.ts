import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DetailsService, EventModel, EventError } from 'src/app/services/details.service';

@Component({
  templateUrl: './event-payment.component.html',
  styleUrls: ['./event-payment.component.css']
})
export class EventPaymentComponent implements OnInit {
  public event = EventError;
  public finished_loading = false;

  constructor(private route: ActivatedRoute, public detailsService: DetailsService, private router: Router) { }

  public ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.detailsService.getEventInfo(this.event.id).subscribe({
      next: (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
        this.finished_loading = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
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
