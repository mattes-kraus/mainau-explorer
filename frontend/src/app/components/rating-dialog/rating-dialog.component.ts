import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { ActivatedRoute } from '@angular/router';
import { NgxStarsComponent } from 'ngx-stars';

@Component({
  selector: 'app-rating-dialog',
  templateUrl: './rating-dialog.component.html',
  styleUrls: ['./rating-dialog.component.css']
})
export class RatingDialogComponent implements OnInit {
  public stars = this.data.initRating;
  public anonym = false;

  @ViewChild(NgxStarsComponent) starsComponent!: NgxStarsComponent;

  constructor(@Inject(MAT_DIALOG_DATA) public data: { name: string, initRating: number, inputComponent: NgxStarsComponent }, private route: ActivatedRoute) { }

  ngOnInit(): void {
  }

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
