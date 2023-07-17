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
  public amount = [0, 0, 0, 0, 0];
  public message = '&nbsp';
  public tt_message = '';
  public ratings_info = { total: 0, mean: NaN };

  constructor(private payment: PaymentService, private route: ActivatedRoute, public detailsService: DetailsService, private router: Router) { }

  public ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
      console.log(this.event);
    });
    /*Theoretisch für amountzunahme
    this.route.queryParamMap.subscribe(params => {
      const amountString = params.get('amount');
      console.log(amountString);
      // this.amount = JSON.parse(amountString) as number[];
      if (amountString) {
        this.amount = amountString.slice(1, -1).split(',').map((value) => parseInt(value.trim(), 10));
      }
      console.log(this.amount);
    });*/

    this.detailsService.getRating(true, this.event.id, false).subscribe((serverRatingList) => this.ratings_info = this.detailsService.calcRatingsInfo(serverRatingList));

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

    if (this.payment.amount !== this.amount) {
      this.amount = this.payment.amount;
    }

  }

  public formatDate(date: Date): Date {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    return new Date(year, month, day, 0, 0, 0, 0);
  }

  public tooltip(id: number): void {
    let tmp = '';

    switch (id) {
      case 0:
        tmp = 'Als Erwachsen gelten alle Personen, die keinen Sonderregularien entsprechen.';
        break;
      case 1:
        tmp = 'Als Senioren gelten Personen, die in der Rente und/oder über 64 Jahre alt sind.';
        break;
      case 2:
        tmp = 'Als Kind gelten Personen im Alter zwischen 4 und 14 Jahren.';
        break;
      case 3:
        tmp = 'Als Kleinkind gelten Personen im Alter zwischen 0 und 3 Jahren.';
        break;
      case 4:
        tmp = 'Als ermäßigte Personen gelten Schüler, Auszubildende, Vollzeitstudierende und Menschen ab einem Grad der Behinderung von 80.';
        break;
      default:
        this.tt_message = '';
        break;
    }

    if (this.tt_message === tmp) {
      this.tt_message = '';
    }
    else {
      this.tt_message = tmp;
    }

  }

  public specialPrice(event: EventModel, percent: number): String {
    //const special_price= this.event.price*percent/100;
    const special_price = (this.event.price - (this.event.price * percent)).toFixed(2);
    return special_price;
  }

  public subtract(id: number): void {
    this.amount[id] -= 1;
    this.ticketAmount();
    this.payment.amount = this.amount;
  }

  public add(id: number): void {
    this.amount[id] += 1;
    this.ticketAmount();
    this.payment.amount = this.amount;
  }

  public ticketAmount(): boolean {
    for (const i of this.amount) {
      if (Number(i) > 0) {
        this.message = '&nbsp';
        return true;
      }
    }
    this.message = 'Bitte wählen Sie mindestens ein Ticket aus.';
    return false;
  }

  public calculate(event: EventModel): String {
    const cost = (this.amount[0] * Number(this.specialPrice(event, 0)) + this.amount[1] * Number(this.specialPrice(event, 0.1)) + this.amount[2] * Number(this.specialPrice(event, 0.2)) + this.amount[3] * Number(this.specialPrice(event, 0.3)) + this.amount[4] * Number(this.specialPrice(event, 0.15))).toFixed(2);
    return cost;
  }

  public goToBachelor(event: EventModel): void {
    if (this.ticketAmount()) {
      console.log(this.amount);
      const amountString = JSON.stringify(this.amount);
      this.router.navigate(['events', event.id, 'payment', 'bachelorcard'], {
        queryParams: { amount: amountString }
      });
    }
  }

  public goToHci(event: EventModel): void {
    if (this.ticketAmount()) {
      console.log(this.amount);
      const amountString = JSON.stringify(this.amount);
      this.router.navigate(['events', event.id, 'payment', 'hcipal'], {
        queryParams: { amount: amountString }
      });
    }
  }

  public goToSwp(event: EventModel): void {
    if (this.ticketAmount()) {
      console.log(this.amount);
      const amountString = JSON.stringify(this.amount);
      this.router.navigate(['events', event.id, 'payment', 'swpsafe'], {
        queryParams: { amount: amountString }
      });
    }
  }

}
