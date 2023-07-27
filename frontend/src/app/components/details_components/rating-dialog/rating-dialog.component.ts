import { Component, Inject, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { NgxStarsComponent } from 'ngx-stars';

@Component({
  selector: 'app-rating-dialog',
  templateUrl: './rating-dialog.component.html',
  styleUrls: ['./rating-dialog.component.css']
})
export class RatingDialogComponent {
  public stars = this.data.initRating;
  public anonym = false;

  @ViewChild(NgxStarsComponent) starsComponent!: NgxStarsComponent;

  /**
   * @param data for communication between detail page and dialog window
   * data.inputComponent allows us to synchronize clicked stars in popup and on the detail page
   */
  constructor(@Inject(MAT_DIALOG_DATA) public data: { name: string, initRating: number, inputComponent: NgxStarsComponent }) { }

  /**
   * This is so the user can't rate with 0 stars
   * The rating is also transferred to the page
   */
  onRatingSet(rating: number): void {
    if (rating < 1) {
      rating = 1;
      this.starsComponent.setRating(1);
    }
    this.stars = rating;
    this.data['inputComponent'].setRating(rating);
  }

  onToggleChange(value: MatSlideToggleChange): void {
    this.anonym = value.checked;
  }

  onClosed(): JSON {
    return JSON.parse('{"stars": ' + this.stars + ', "anonym":' + this.anonym + '}');
  }
}
