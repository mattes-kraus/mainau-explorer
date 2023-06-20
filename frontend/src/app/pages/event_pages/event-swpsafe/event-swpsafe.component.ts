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
  public error_status = false;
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
    if (!this.error) {
      console.log('trying to pay....');
      this.loading = true;
      this.eventService.postBuyEventSwpsafe(this.code, this.event.id).subscribe({
        next: (serverInfo) => {
          console.log(serverInfo);
          this.transfer(this.event);
        },
        error: (err) => {
          this.error = true;
          this.message = this.paymentService.translateError(JSON.parse(JSON.stringify(err)).error.error);
          console.error(err);
          this.button_disabled = true;
          this.loading = false;
        }
      });
    }
  }

  codeCheck(): void {
    //[TODO] richtiger Code check
    //const nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    //this.error_status[0] = !nameRegex.test(this.name);
    if (this.code.length !== 12) {
      this.error_status = true;
      this.error = true;
      this.message = 'Code muss 12 Zeichen lang sein.';
      this.button_disabled = true;
    }
    else {
      this.error_status = false;
      this.error = false;
      this.message = '&nbsp';
      this.button_disabled = false;
    }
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


  //[TODO] transfer korrekt einbauen
  public transfer(event: EventModel): void {
    this.router.navigate(['events', event.id, 'payment', 'success']);
  }

}
