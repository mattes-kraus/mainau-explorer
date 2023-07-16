import { Component, Input } from '@angular/core';
import { DetailsService, EventModel } from 'src/app/services/details.service';
import { faStar } from '@fortawesome/free-regular-svg-icons';
@Component({
  selector: 'app-date-and-price',
  templateUrl: './date-and-price.component.html',
  styleUrls: ['./date-and-price.component.css']
})

export class DateAndPriceComponent {
  public star = faStar;
  public tt_message = false;
  public formatted_stars = '';

  @Input() event!: EventModel;
  @Input() mean_ratings!: number;
  @Input() amount_ratings!: number;

  constructor(public detailsService: DetailsService) { }

  public tooltip(): void {
    this.tt_message = !this.tt_message;
  }
}