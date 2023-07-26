import { Component, DoCheck, Input, ViewChild } from '@angular/core';
import { DetailsService, EventModel } from 'src/app/services/details.service';
import { faStar } from '@fortawesome/free-regular-svg-icons';
import { NgxStarsComponent } from 'ngx-stars';
@Component({
  selector: 'app-infos',
  templateUrl: './infos.component.html',
  styleUrls: ['./infos.component.css']
})

/**
 * Small Infobox which informs user about event rating, date and price
 */
export class InfosComponent implements DoCheck {
  public star = faStar;
  public tt_message = false;
  public formatted_stars = '';

  @ViewChild('smallStars') smallStars!: NgxStarsComponent;

  @Input() event!: EventModel;
  @Input() rating_info!: { total: number, mean: number };
  @Input() rating = false;
  @Input() date = false;
  @Input() price = false;

  constructor(public detailsService: DetailsService) { }

  ngDoCheck(): void {
    if (!Number.isNaN(this.rating_info.mean) && this.smallStars !== undefined) {
      this.smallStars.setRating(this.rating_info.mean);
    }
  }

  public displayRating(): boolean {
    return this.rating_info.total !== 0 && !Number.isNaN(this.rating_info.mean);
  }

  public tooltip(): void {
    this.tt_message = !this.tt_message;
  }
}