import { Component, Inject, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { NgxStarsComponent } from 'ngx-stars';

@Component({
  selector: 'app-rating-dialog',
  templateUrl: './rating-dialog.component.html',
  styleUrls: ['./rating-dialog.component.css']
})
export class RatingDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: {name: string, initRating: number, inputComponent: NgxStarsComponent}, private dialogRef: MatDialogRef<RatingDialogComponent>) { }

  @ViewChild(NgxStarsComponent)
  starsComponent!: NgxStarsComponent;
  
  public stars = this.data.initRating;
  public anonym = false;
  

  onRatingSet(rating: number): void {
    if(rating < 1) {
      rating = 1;
      this.starsComponent.setRating(1);
    }
    this.stars = rating;
    console.log(this.stars);
    this.data['inputComponent'].setRating(rating);
  }

  onToggleChange(value: MatSlideToggleChange): void {
    this.anonym = value.checked;
  }

  onClosed(): JSON {
    return JSON.parse('{"stars": ' + this.stars + ', "anonym":' + this.anonym+ '}');
  }
}
