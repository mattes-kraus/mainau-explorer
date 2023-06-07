import { Component, Input } from '@angular/core';
import { EventError } from 'src/app/models/event';

@Component({
  selector: 'app-date-and-price',
  templateUrl: './date-and-price.component.html',
  styleUrls: ['./date-and-price.component.css']
})
export class DateAndPriceComponent {

  @Input()
  event = EventError;

  public changeEndDate(): string {
    if (this.event.end_date === this.event.start_date) {
      return this.formatDate(this.event.start_date);
    }
    else {
      return this.formatDate(this.event.start_date) + ' - ' + this.formatDate(this.event.end_date);
    }
  }

  public formatDate(date: string): string {
    const originalDate = new Date(date);
    const formattedDate = originalDate.toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' });
    return formattedDate;
  }
}
