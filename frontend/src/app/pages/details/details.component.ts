import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DetailsService, EventError, LocationError } from 'src/app/services/details.service';
import { firstValueFrom } from 'rxjs';
import { NgxStarsComponent } from 'ngx-stars';
import { MatDialog } from '@angular/material/dialog';
import { RatingModel } from 'src/app/models/rating';
import { RatingDialogComponent } from 'src/app/components/rating-dialog/rating-dialog.component';
import { ProfileService, UserModel, UserError } from 'src/app/services/profile.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.css']
})

export class DetailsComponent implements OnInit {

  @ViewChild('ratingOutput')
  starsOutputComponent!: NgxStarsComponent;
  @ViewChild('ratingInput')
  starsInputComponent!: NgxStarsComponent;

  private numberRegex = /^[0-9]+$/;
  public is_event = false;
  public event = EventError;
  public location = LocationError;
  public finished_loading = false;
  public ratings!: RatingModel[];
  public mean_ratings = Number.NaN;
  public amount_ratings = 0;
  public email?: string;
  public myRating!: number;
  public comment = '';
  public profile_info = UserError;
  public anonymCheck = false;
  public maxCommentLength = 300;

  constructor(private route: ActivatedRoute, public detailsService: DetailsService, public profileService: ProfileService, private sanitizer: DomSanitizer,
    public dialog: MatDialog, public snackBar: MatSnackBar) { }

  /**
   * Here we use the parameter we recieve to determine if it is an event or location
   * If it is an event (id) we use it to access the whole event object and the
   * corresponding location
   * Then we use the location name to get the location
   * Then we add a marker for that location to the small map
   */
  public async ngOnInit(): Promise<void> {
    this.route.url.subscribe(urlSegments => {
      this.is_event = this.numberRegex.test(urlSegments[urlSegments.length - 1].path);
    });

    if (this.is_event) {
      this.route.params.subscribe(params => {
        this.event = JSON.parse(JSON.stringify(params));
      });
      this.event = await firstValueFrom(this.detailsService.getEventInfo(this.event.id));
      this.event.start_date = this.formatDate(new Date(this.event.start_date));
      this.event.end_date = this.formatDate(new Date(this.event.end_date));
    }

    this.is_event ? this.location.name = this.event.location :
      this.route.params.subscribe(params => {
        const loc = JSON.parse(JSON.stringify(params));
        this.location.name = loc.name.replace(/_/g, ' ').replace(/'/g, '&quot;');
      });

    this.location = await firstValueFrom(this.detailsService.getLocationInfo(this.location.name));

    this.detailsService.getRating(this.is_event, (this.is_event ? this.event.id : this.location.id), false).subscribe((serverRatingList) => {
      // initialize rating list containing all ratings
      this.ratings = serverRatingList;
      this.amount_ratings = this.calcMean();
      // initialize given rating of current email address
      this.profileService.getProfileInfo().subscribe((profile: UserModel) => {
        this.email = profile.email;
        this.updateOwnRating();
        this.starsInputComponent.setRating(this.myRating);
      });
    });

    this.finished_loading = true;

  }

  public formatDate(date: Date): Date {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    return new Date(year, month, day, 0, 0, 0, 0);
  }

  /**
* This is used to have the locations html appear on the page without problems
*/
  public safeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  /**
   * Hier wird der selber-rezensieren Part abgehandelt
   */
  public openDialog(init_rating: number): void {
    console.log(this.email);

    const dialogRef = this.dialog.open(RatingDialogComponent, {
      height: '320px',
      width: '600px',
      data: {
        name: (this.is_event ? this.detailsService.filterTitle(this.event.title) : this.location.name),
        initRating: init_rating,
        inputComponent: this.starsInputComponent
      },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      const givenRating = result;
      if (givenRating === undefined) this.starsInputComponent.setRating(this.myRating);
      else {
        this.detailsService.insertRating(this.is_event, (this.is_event ? this.event.id : this.location.id), false, givenRating['stars'], givenRating['anonym']).subscribe(
          (response) => {
            if (response) {
              this.detailsService.getRating(this.is_event, (this.is_event ? this.event.id : this.location.id), false).subscribe((serverInfo) => {
                this.ratings = serverInfo;
                this.amount_ratings = this.calcMean();
                this.myRating = givenRating['stars'];
                this.snackBar.open('Deine Bewertung von ' + this.myRating + ' Sternen wurde eingereicht!', undefined, { verticalPosition: 'top', duration: 3000 });
              });
            }
          });
      }
    });
  }

  public updateOwnRating(): void {
    this.ratings.forEach(rating => {
      if (rating.email === this.email && rating.is_event === this.is_event && rating.event_location_id === (this.is_event ? this.event.id : this.location.id)) {
        this.myRating = rating.stars;
      }
    });
    if (this.myRating === undefined) {
      this.myRating = 0;
    }
    console.log(this.myRating);
  }

  /**
   * calculates mean of ratings and returns total number of ratings
   */
  public calcMean(): number {
    let sum = 0;
    let count = 0;
    this.ratings.forEach(rating => {
      sum += rating.stars;
      count += 1;
    });
    try {
      this.mean_ratings = sum / count;
      this.starsOutputComponent.setRating(this.mean_ratings);
    } catch (error) {
    }
    return count;
  }

  public async postComment(): Promise<void> {
    if (this.isValid(this.comment)) {
      console.log('trying to post comment...');
      try {
        await this.profileService.addProfileInfo();
        this.profile_info = this.profileService.profile_info;
      } catch (error) {
        console.error('Error retrieving profile information:', error);
      }
      // inreplyto is null, because this comment is not a reply to another comment
      this.detailsService.postComment(this.profile_info.email, this.comment, this.is_event, this.is_event ? this.event.id : this.location.id, this.anonymCheck, null, true).subscribe({
        next: () => {
          this.comment = '';
          console.log('comment posted successfully');
          this.snackBar.open('Dein Kommentar wurde erfolgreich geteilt!', undefined, { verticalPosition: 'top', duration: 3000 });
        },
        error: (err) => {
          console.log(err);
        }
      });
    } else {
      console.log('Please enter a valid comment');
    }

  }

  // Hier evtl Schimpfwörter invalide machen etc
  public isValid(comment: string): boolean {
    return comment !== '' && comment.length <= this.maxCommentLength;  // [TODO] display remaining characters
  }

  public onToggleChange(value: MatSlideToggleChange): void {
    this.anonymCheck = value.checked;
  }

  public remainingCharacters(): number {
    return this.maxCommentLength - this.comment.length;
  }


}