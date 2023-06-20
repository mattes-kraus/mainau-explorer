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
  public error = false;
  public message = 'Alle Felder müssen ausgefüllt sein.';
  public isLoaded = false;

  constructor(private route: ActivatedRoute, private eventService: EventService, private router: Router, private paymentService: PaymentService) {
    this.event = EventError;
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.eventService.getEventInfo(this.event.id).subscribe({
      next: (serverInfo) => {
        this.isLoaded = true;
        this.event = JSON.parse(JSON.stringify(serverInfo));
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  tryToPay(): void {
    if (!this.button_disabled) {
      console.log('trying to pay....');
      this.loading = true;
      this.eventService.postBuyEventHcipal(this.email, this.event.id, this.password).subscribe({
        next: (serverInfo) => {
          console.log(serverInfo);
          this.transfer(this.event);
          this.loading = false;
        },
        error: (err) => {
          this.error = true;
          this.message = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
          console.error(err);
          this.loading = false;
          this.button_disabled = true;
        }
      });
    }
  }

  emailCheck(): void {
    this.error_status[0] = !isEmail(this.email) || this.email.length > 60;
    this.checkReadyToTransfer();
  }

  passwordCheck(): void {
    // This is obviously an assumption, but our product owner said we just have to
    // make the examples work, so to have matching designs
    // we wanted to include an error for this.
    this.error_status[1] = this.password.length < 20 || this.password.length > 60;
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
    (this.error_status.some((e) => e === true)) ?
      this.error = true : this.error = false;
    if (this.error_status[0]) {
      this.message = 'Email nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.message = this.message = 'Passwortlänge muss zwischen 20 und 60 sein.';
      this.button_disabled = true;
    }
    else if ((this.email === '') || (this.password === '')) {
      this.message = 'Alle Felder müssen ausgefüllt sein.';
      this.button_disabled = true;
    }
    else {
      this.message = '&nbsp';
      this.button_disabled = false;
    }
  }

  public transfer(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment', 'success']);
  }

}
