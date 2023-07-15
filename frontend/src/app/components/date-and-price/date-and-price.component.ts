import { Component, Input, OnChanges } from '@angular/core';
import { DetailsService, EventModel } from 'src/app/services/details.service';
import { faStar } from '@fortawesome/free-solid-svg-icons';
@Component({
  selector: 'app-date-and-price',
  templateUrl: './date-and-price.component.html',
  styleUrls: ['./date-and-price.component.css']
})

export class DateAndPriceComponent implements OnChanges{
  public faStar = faStar;
  public tt_message = false;
  public formatted_stars = '';

  @Input() event! : EventModel;
  @Input() meanStars!: number; 

  constructor(public detailsService: DetailsService) { }
  
  ngOnChanges(): void {
    console.log(this.meanStars.toString() + (!Number.isNaN(this.meanStars)));
    if (this.meanStars !== null && this.meanStars !== undefined && !Number.isNaN(this.meanStars)) {
    this.formatted_stars = Math.round((this.meanStars * 10) / 10).toFixed(1); }
  }

  public tooltip(): void {
    this.tt_message = !this.tt_message;
  }
}