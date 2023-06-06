import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventModel } from 'src/app/models/event';
import { EventService } from 'src/app/services/event.service';

@Component({
  templateUrl: './event-bachelorcard.component.html',
  styleUrls: ['./event-bachelorcard.component.css']
})
export class EventBachelorcardComponent implements OnInit{

  public event: EventModel;
  public button_disabled = true;
  public name = '';
  public card_number = '';
  public check_digit = '';
  public date = '';
  public error_status = [false, false, false, false];
  public errorMessage = '';

  constructor(private route: ActivatedRoute, private eventService: EventService, private router: Router) {
    const errorJson = '{ "title": "", "description_html":"loading..." }';
    this.event = JSON.parse(errorJson);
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

  nameCheck(): void {
    const nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[0] = !nameRegex.test(this.name) || (this.name.length>60);
    this.checkReadyToTransfer();
  }

  cardNumberCheck(): void {
    // regex für gängige Kreditkartennummermustern versch. Kreditkartenanbieter
    const cardNumberRegex = /^(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\d{3})\d{11})$/;
    this.error_status[1] = !cardNumberRegex.test(this.card_number) || (this.card_number.length>60);
    this.checkReadyToTransfer();
  }

  checkDigitCheck(): void {
    const checkDigitRegex = /^\b\d{15,16}\b$/;
    this.error_status[2] = !checkDigitRegex.test(this.check_digit) || (this.check_digit.length>60);
    this.checkReadyToTransfer();
  }

  dateCheck(): void {
    const dateRegex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    this.error_status[3] = !dateRegex.test(this.date) || (this.date.length>60);
    this.checkReadyToTransfer();
  }

  public filterTitle(title: string): string {
    if(title === undefined) return '';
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
    this.router.navigate(['events', event.id,'payment']);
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
      this.errorMessage = 'Ablaufdatum nicht valide';
      this.button_disabled = true;
    }
    else if ((this.name === '') || (this.card_number === '') || (this.check_digit === '')
      || (this.date === '')){
      this.errorMessage = '';
      this.button_disabled = true;
    }
    else {
      this.errorMessage = '';
      this.button_disabled = false;
    }
  }

  public transfer(event: EventModel): void{
    this.router.navigate(['events', event.id,'payment','success']);
  }

}
