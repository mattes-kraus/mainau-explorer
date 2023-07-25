import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DetailsService, EventModel, EventError } from 'src/app/services/details.service';
import { PaymentService } from 'src/app/services/payment.service';

@Component({
  templateUrl: './event-payment.component.html',
  styleUrls: ['./event-payment.component.css']
})
export class EventPaymentComponent implements OnInit {
  public event = EventError;
  public finished_loading = false;
  public message = '';
  public tt_message = '';
  public rating_info = { total: 0, mean: NaN };

  constructor(public payment: PaymentService, private route: ActivatedRoute, public detailsService: DetailsService, private router: Router) { }

  public ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
      console.log(this.event);
    });
    this.detailsService.getRating(true, this.event.id, false).subscribe((serverRatingList) => this.rating_info = this.detailsService.calcRatingsInfo(serverRatingList));

    this.detailsService.getEventInfo(this.event.id).subscribe({
      next: (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
        this.event.start_date = this.formatDate(new Date(this.event.start_date));
        this.event.end_date = this.formatDate(new Date(this.event.end_date));
        this.finished_loading = true;
      },
      error: (err) => {
        console.error(err);
      }
    });

    this.ticketAmount();
  }

  public formatDate(date: Date): Date {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    return new Date(year, month, day, 0, 0, 0, 0);
  }

  public tooltip(id: number): void {
    this.tt_message = this.payment.tooltip(id, this.tt_message);
  }


  public subtract(id: number): void {
    this.payment.amount[id] -= 1;
    this.ticketAmount();
  }

  public add(id: number): void {
    this.payment.amount[id] += 1;
    this.ticketAmount();
  }

  public ticketAmount(): boolean {
    for (const i of this.payment.amount) {
      if (Number(i) > 0) {
        this.message = '&nbsp';
        return true;
      }
    }
    this.message = 'Bitte wähle mindestens ein Ticket aus.';
    return false;
  }


  public goToBachelor(event: EventModel): void {
    if (this.ticketAmount()) {
      this.router.navigate(['events', event.id, 'payment', 'bachelorcard']);
    }
  }

  public goToHci(event: EventModel): void {
    if (this.ticketAmount()) {
      this.router.navigate(['events', event.id, 'payment', 'hcipal']);
    }
  }

  public goToSwp(event: EventModel): void {
    if (this.ticketAmount()) {
      this.router.navigate(['events', event.id, 'payment', 'swpsafe']);
    }
  }

}
