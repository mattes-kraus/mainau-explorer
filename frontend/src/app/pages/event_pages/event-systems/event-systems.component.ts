import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginInputComponent } from 'src/app/components/input_components/login-input/login-input.component';
import { NameInputComponent } from 'src/app/components/input_components/name-input/name-input.component';
import { EventError, EventModel } from 'src/app/models/event';
import { EventService } from 'src/app/services/event.service';
import { InputService } from 'src/app/services/input.service';
import { PaymentService } from 'src/app/services/payment.service';

@Component({
  templateUrl: './event-systems.component.html',
  styleUrls: ['./event-systems.component.css']
})
export class EventSystemsComponent implements OnInit {
  @ViewChild('hciInput', { static: false }) hciInput!: LoginInputComponent;
  @ViewChild('nameInput', { static: false }) nameInput!: NameInputComponent;
  active = '';
  public event = EventError;
  public loading = false;
  public message = 'Alle Felder müssen ausgefüllt sein.';
  error_message = '';
  name_message = '';
  public isLoaded = false;
  public code = '';
  public swp_error = false;
  public card_number = '';
  public security = '';
  public exp_date = '';
  bachelor_errors = Array(3).fill(false);

  constructor(private route: ActivatedRoute, private eventService: EventService, private router: Router, private paymentService: PaymentService,
    private inputService: InputService) {
  }

  ngOnInit(): void {
    this.route.url.subscribe(urlSegments => this.active = urlSegments[urlSegments.length - 1].path);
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
    switch (this.active) {
      case 'bachelorcard':
        this.payBachelor();
        return;
      case 'hcipal':
        this.payHci();
        return;
      case 'swpsafe':
        this.paySwp();
        return;
      default:
        return;
    }
  }

  payBachelor(): void {
    if (this.message === '&nbsp') {
      console.log('trying to pay....');
      this.loading = true;
      const full_name = this.nameInput.first_name + ' ' + this.nameInput.last_name;
      this.eventService.postBuyEventBachelorcard(full_name, this.card_number, this.security, this.exp_date, this.event.id).subscribe({
        next: (serverInfo) => {
          console.log(serverInfo);
          this.transfer(this.event);
          this.loading = false;
        },
        error: (err) => {
          this.message = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
          this.error_message = this.message;
          console.error(err);
          this.loading = false;
        }
      });
    }
  }

  cardNumberCheck(): void {
    const cardNumberRegex = /^(([0-9]{4})-){3}[0-9]{4}$/;
    this.bachelor_errors[0] = !cardNumberRegex.test(this.card_number) || (this.card_number.length > 60);
    this.checkBachelor();
  }

  checkDigitCheck(): void {
    const checkDigitRegex = /^\b\d{3,16}\b$/; // [TODO]: prev: 15,16 statt 3,16. keine ahnung woher ihr das habt aber ich glaube normalerweise sind diese Ziffern dreistellig
    this.bachelor_errors[1] = !checkDigitRegex.test(this.security) || (this.security.length !== 3);
    this.checkBachelor();
  }

  dateCheck(): void {
    const dateRegex = /^(0?[1-9]|1[0-2])\/([0-9]{2})$/;
    this.bachelor_errors[2] = !dateRegex.test(this.exp_date);
    this.checkBachelor();
  }

  checkBachelor(): void {
    if (this.name_message !== 'Alle Felder müssen ausgefüllt sein.'
      && this.name_message !== '&nbsp')
      this.message = this.name_message;
    else {
      if (this.bachelor_errors[0])
        this.message = 'Kartennummer entspricht Format xxxx-xxxx-xxxx-xxxx.';
      else if (this.bachelor_errors[1])
        this.message = 'Prüfziffer ist dreistellig.';
      else if (this.bachelor_errors[2])
        this.message = 'Ablaufdatum entspricht Format xx/xx.';
      else if ((this.name_message === 'Alle Felder müssen ausgefüllt sein.') || (this.card_number === '') || (this.security === '')
        || (this.exp_date === ''))
        this.message = 'Alle Felder müssen ausgefüllt sein.';
      else
        this.message = '&nbsp';
    }
  }

  payHci(): void {
    if (this.message === '&nbsp') {
      console.log('trying to pay....');
      this.loading = true;
      this.eventService.postBuyEventHcipal(this.hciInput.email, this.event.id, this.hciInput.password).subscribe({
        next: (serverInfo) => {
          console.log(serverInfo);
          this.transfer(this.event);
          this.loading = false;
        },
        error: (err) => {
          this.message = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
          this.error_message = this.message;
          this.inputService.wrong_email = this.hciInput.email;
          this.inputService.wrong_password = this.hciInput.password;
          console.error(err);
          this.loading = false;
        }
      });
    }
  }

  paySwp(): void {
    if (this.message === '&nbsp') {
      console.log('trying to pay....');
      this.loading = true;
      this.eventService.postBuyEventSwpsafe(this.code, this.event.id).subscribe({
        next: (serverInfo) => {
          console.log(serverInfo);
          this.transfer(this.event);
        },
        error: (err) => {
          this.swp_error = true;
          this.message = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
          console.error(err);
          this.loading = false;
          this.paymentService.wrong_code = this.code;
          this.error_message = this.message;
        }
      });
    }
  }

  checkSwp(): void {
    (this.code.length === 12 || this.code === '') ?
      this.swp_error = false : this.swp_error = true;
    if (this.code === '')
      this.message = 'Alle Felder müssen ausgefüllt sein.';
    else if (this.code.length !== 12)
      this.message = 'Code muss 12 Zeichen lang sein.';
    else if (this.paymentService.checkWrongCode(this.code))
      this.message = this.error_message;
    else
      this.message = '&nbsp';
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

  public goToPayment(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment']);
  }

  public transfer(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment', 'success']);
  }
}