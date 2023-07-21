import { Component, DoCheck, Input, ViewChild } from '@angular/core';
import { DetailsService, EventModel } from 'src/app/services/details.service';
import { faStar } from '@fortawesome/free-regular-svg-icons';
import { NgxStarsComponent } from 'ngx-stars';
@Component({
  selector: 'app-date-and-price',
  templateUrl: './date-and-price.component.html',
  styleUrls: ['./date-and-price.component.css']
})

export class DateAndPriceComponent implements DoCheck{
  public star = faStar;
  public tt_message = false;
  public formatted_stars = '';

  @ViewChild('smallStars')
  smallStars!: NgxStarsComponent;
  
  @Input() event!: EventModel;
  @Input() ratings!: { total: number, mean: number };

  constructor(public detailsService: DetailsService) { }

  ngDoCheck(): void {
    if (!Number.isNaN(this.ratings.mean) && this.smallStars !== undefined) {
      this.smallStars.setRating(this.ratings.mean);
    }
  }

  public displayRating():boolean {
    return this.ratings.total !== 0 && !Number.isNaN(this.ratings.mean);
  }

  public tooltip(): void {
    this.tt_message = !this.tt_message;
  }
}