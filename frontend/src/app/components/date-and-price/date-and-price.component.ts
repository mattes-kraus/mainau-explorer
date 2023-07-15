import { Component, Input } from '@angular/core';
import { DetailsService, EventError } from 'src/app/services/details.service';
import { faStar } from '@fortawesome/free-solid-svg-icons';
@Component({
  selector: 'app-date-and-price',
  templateUrl: './date-and-price.component.html',
  styleUrls: ['./date-and-price.component.css']
})

export class DateAndPriceComponent {
  public faStar = faStar;
  public tt_message = false;

  @Input()
  event = EventError;

  constructor(public detailsService: DetailsService) { }

  public tooltip(): void {
    this.tt_message = !this.tt_message;
  }

  public formatStars(): string {
    if (this.event.stars === null) return '';
    return (Math.round(this.event.stars * 10) / 10).toFixed(1);
  }
}