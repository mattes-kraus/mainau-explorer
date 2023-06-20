import { EventListenerFocusTrapInertStrategy } from '@angular/cdk/a11y';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventError, EventModel } from 'src/app/models/event';
import { EventService } from 'src/app/services/event.service';
import { PaymentService } from 'src/app/services/payment.service';

@Component({
  templateUrl: './event-bachelorcard.component.html',
  styleUrls: ['./event-bachelorcard.component.css']
})
export class EventBachelorcardComponent implements OnInit {

  public event: EventModel;
  public button_disabled = true;
  public loading = false;
  public full_name = '';
  public card_number = '';
  public security = '';
  public exp_date = '';
  public error_status = [false, false, false, false];
  public error = false;
  public message = 'Alle Felder müssen ausgefüllt sein.';
  public namePlaceholder = 'Max Mustermann';
  public cardNrPlaceholder = '1111-2222-3333-4444';
  public securityPlaceholder = '123';
  public datePlaceholder = 'MM/JJ';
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
      this.eventService.postBuyEventBachelorcard(this.full_name, this.card_number, this.security, this.exp_date, this.event.id).subscribe({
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

  public filterTitle(title: string): string {
    if (title === undefined) return '';
    const regex = /\((.*?)\)/g;
    return title.replace(regex, '');
  }

  nameCheck(): void {
    const nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+ [a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð,.'-]+$/u;
    this.error_status[0] = !nameRegex.test(this.full_name) || (this.full_name.length > 60);
    this.checkReadyToTransfer();
  }

  cardNumberCheck(): void {
    const cardNumberRegex = /^(([0-9]{4})-){3}[0-9]{4}$/;
    this.error_status[1] = !cardNumberRegex.test(this.card_number) || (this.card_number.length > 60);
    this.checkReadyToTransfer();
  }

  checkDigitCheck(): void {
    const checkDigitRegex = /^\b\d{3,16}\b$/; // [TODO]: prev: 15,16 statt 3,16. keine ahnung woher ihr das habt aber ich glaube normalerweise sind diese Ziffern dreistellig
    this.error_status[2] = !checkDigitRegex.test(this.security) || (this.security.length !== 3);
    this.checkReadyToTransfer();
  }

  dateCheck(): void {
    const dateRegex = /^(0?[1-9]|1[0-2])\/([0-9]{2})$/;
    this.error_status[3] = !dateRegex.test(this.exp_date);
    this.checkReadyToTransfer();
  }

  public goToPayment(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment']);
  }

  checkReadyToTransfer(): void {
    (this.error_status.some((e) => e === true)) ?
      this.error = true : this.error = false;
    if (this.error_status[0]) {
      this.message = 'Bitte geben Sie Vornamen und Nachnamen an.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.message = 'Kartennummer entspricht Format xxxx-xxxx-xxxx-xxxx.';
      this.button_disabled = true;
    }
    else if (this.error_status[2]) {
      this.message = 'Prüfziffer ist dreistellig.';
      this.button_disabled = true;
    }
    else if (this.error_status[3]) {
      this.message = 'Ablaufdatum entspricht Format xx/xx.';
      this.button_disabled = true;
    }
    else if ((this.full_name === '') || (this.card_number === '') || (this.security === '')
      || (this.exp_date === '')) {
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
