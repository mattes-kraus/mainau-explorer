import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventError, EventModel } from 'src/app/models/event';
import { EventService } from 'src/app/services/event.service';
import { PaymentService } from 'src/app/services/payment.service';
import isEmail from 'validator/lib/isEmail';

@Component({
  templateUrl: './event-hcipal.component.html',
  styleUrls: ['./event-hcipal.component.css']
})
export class EventHcipalComponent implements OnInit {

  public event: EventModel;
  public button_disabled = true;
  public loading = false;
  public email = '';
  public password = '';
  public error_status = [false, false];
  public errorMessage = '';

  constructor(private route: ActivatedRoute, private eventService: EventService, private router: Router, private paymentService: PaymentService) {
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

  tryToPay(): void {
    console.log('trying to pay....');
    // this.button_disabled = true;
    this.loading = true;
    this.eventService.postBuyEventHcipal(this.email, this.event.id, this.password).subscribe({
      next: (serverInfo) => {
        console.log(serverInfo);
        this.transfer(this.event);
        // this.button_disabled = false;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
        console.error(err);
        // this.button_disabled = false;
        this.loading = false;
      }
    });
  }

  emailCheck(): void {
    this.error_status[0] = !isEmail(this.email) || this.email.length > 60;
    this.errorMessage = 'Email nicht valide';
    this.checkReadyToTransfer();
  }

  passwordCheck(): void {
    //[TODO] richtiger passwort check, falls notwendig
    //const cardNumberRegex = /^(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\d{3})\d{11})$/;
    //this.error_status[3] = !cardNumberRegex.test(this.password);
    this.checkReadyToTransfer();
  }

  public goToPayment(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment']);
  }

  public filterTitle(title: string): string {
    if (title === undefined) return '';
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

  checkReadyToTransfer(): void {
    if (this.error_status[0]) {
      this.errorMessage = 'Email nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.errorMessage = 'Passwort nicht valide.';
      this.button_disabled = true;
    }
    else if ((this.email === '') || (this.password === '')) {
      this.errorMessage = '';
      this.button_disabled = true;
    }
    else {
      this.errorMessage = '';
      this.button_disabled = false;
    }
  }

  public transfer(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment', 'success']);
  }

}
