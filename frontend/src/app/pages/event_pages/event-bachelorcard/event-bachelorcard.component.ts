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
  public fullname = '';
  public cardnumber = '';
  public security = '';
  public expdate = '';
  public error_status = [false, false, false, false];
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
    this.loading = true;
    this.eventService.postBuyEventBachelorcard(this.fullname, this.cardnumber, this.security, this.expdate, this.event.id).subscribe({
      next: (serverInfo) => {
        console.log(serverInfo);
        this.transfer(this.event);
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
        console.error(err);
        this.loading = false;
      }
    });
  }

  public filterTitle(title: string): string {
    if (title === undefined) return '';
    const regex = /\((.*?)\)/g;
    return title.replace(regex, '');
  }

  nameCheck(): void {
    const nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+ [a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð,.'-]+$/u;
    this.error_status[0] = !nameRegex.test(this.fullname) || (this.fullname.length > 60);
    this.checkReadyToTransfer();
  }

  cardNumberCheck(): void {
    const cardNumberRegex = /^(([0-9]{4})-){3}[0-9]{4}$/;
    this.error_status[1] = !cardNumberRegex.test(this.cardnumber) || (this.cardnumber.length > 60);
    this.checkReadyToTransfer();
  }

  checkDigitCheck(): void {
    const checkDigitRegex = /^\b\d{3,16}\b$/; // [TODO]: prev: 15,16 statt 3,16. keine ahnung woher ihr das habt aber ich glaube normalerweise sind diese Ziffern dreistellig
    this.error_status[2] = !checkDigitRegex.test(this.security) || (this.security.length > 60);
    this.checkReadyToTransfer();
  }

  dateCheck(): void {
    const dateRegex = /^(0?[1-9]|1[0-2])\/([0-9]{2})$/;
    this.error_status[3] = !dateRegex.test(this.expdate);
    this.checkReadyToTransfer();
  }

  public goToPayment(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment']);
  }

  checkReadyToTransfer(): void {
    if (this.error_status[0]) {
      this.errorMessage = 'Name nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.errorMessage = 'Kartennummer nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[2]) {
      this.errorMessage = 'Prüfziffer nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[3]) {
      this.errorMessage = 'Ablaufdatum nicht valide.';
      this.button_disabled = true;
    }
    else if ((this.fullname === '') || (this.cardnumber === '') || (this.security === '')
      || (this.expdate === '')) {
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
