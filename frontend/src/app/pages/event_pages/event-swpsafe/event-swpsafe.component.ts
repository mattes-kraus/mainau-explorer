import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventError, EventModel } from 'src/app/models/event';
import { EventService } from 'src/app/services/event.service';
import { PaymentService } from 'src/app/services/payment.service';

@Component({
  templateUrl: './event-swpsafe.component.html',
  styleUrls: ['./event-swpsafe.component.css']
})

export class EventSwpsafeComponent implements OnInit {

  public event: EventModel;
  public button_disabled = true;
  public loading = false;
  public code = '';
  public error_status = [false];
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
    this.eventService.postBuyEventSwpsafe(this.code, this.event.id).subscribe({
      next: (serverInfo) => {
        console.log(serverInfo);
        this.transfer(this.event);
        this.button_disabled = false;
        // this.loading = false;
      },
      error: (err) => {
        this.errorMessage = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
        console.error(err);
        //this.button_disabled = false;
        this.loading = false;
      }
    });
  }

  codeCheck(): void {
    //[TODO] richtiger Code check
    //const nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    //this.error_status[0] = !nameRegex.test(this.name);
    this.error_status[0] = !(this.code.length === 12);
    this.checkReadyToTransfer();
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

  checkReadyToTransfer(): void {
    if (this.error_status[0]) {
      this.errorMessage = 'Code nicht valide.';
      this.button_disabled = true;
    }
    else if ((this.code === '')) {
      this.errorMessage = '';
      this.button_disabled = true;
    }
    else {
      this.errorMessage = '';
      this.button_disabled = false;
    }
  }

  //[TODO] transfer korrekt einbauen
  public transfer(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment', 'success']);
  }

}
