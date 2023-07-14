import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DetailsService, EventError, LocationError } from 'src/app/services/details.service';
import { Observable, firstValueFrom } from 'rxjs';
import { NgxStarsComponent } from 'ngx-stars';
import { MatDialog } from '@angular/material/dialog';
import { RatingModel } from 'src/app/models/rating';
import { RatingDialogComponent } from 'src/app/components/rating-dialog/rating-dialog.component';
import { ProfileService, UserModel, UserError } from 'src/app/services/profile.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { CommentModel } from 'src/app/models/comment';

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
  public ratingMean = 0;
  public n_ratings = 0;
  public email?: string;
  public myRating!: number;
  public comment = '';
  public profile_info = UserError;
  public anonymCheck = false;
  public maxCommentLength = 300;
  public comments?: CommentModel[] = [];
  public comment1?: CommentModel;
  public comment2?: CommentModel;
  public firstCommentExists = false;
  public secondCommentExists = false;
  public moreCommentsExist = false;
  public userName1 = '';
  public userName2 = '';

  constructor(private route: ActivatedRoute, public detailsService: DetailsService, public profileService: ProfileService, private sanitizer: DomSanitizer,
    public dialog: MatDialog, public snackBar: MatSnackBar, public router: Router) { }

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
    }

    this.is_event ? this.location.name = this.event.location :
      this.route.params.subscribe(params => {
        const loc = JSON.parse(JSON.stringify(params));
        this.location.name = loc.name.replace(/_/g, ' ').replace(/'/g, '&quot;');
      });

    this.location = await firstValueFrom(this.detailsService.getLocationInfo(this.location.name, -1));

    this.detailsService.getRating(this.is_event, (this.is_event ? this.event.id : this.location.id), false).subscribe((serverRatingList) => {
      // initialize rating list containing all ratings
      this.ratings = serverRatingList;
      this.n_ratings = this.calcMean();
      // initialize given rating of current email address
      this.profileService.getProfileInfo().subscribe((profile: UserModel) => {
        this.email = profile.email;
        this.updateOwnRating();
        this.starsInputComponent.setRating(this.myRating);
      });
    });

    this.loadFirstComments();
    console.log('first comment exists: ' + this.firstCommentExists);
    console.log('second comment exists: ' + this.secondCommentExists);
    console.log('comment1: ' + this.comment1?.comment);
    console.log('comment2: ' + this.comment2?.comment);

    this.finished_loading = true;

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
                this.n_ratings = this.calcMean();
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
      this.ratingMean = sum / count;
      this.starsOutputComponent.setRating(this.ratingMean);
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
          this.loadFirstComments(); // Comments should be refreshed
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
    const whiteSpaceRegex = /.*\S.*/;
    return comment !== '' && whiteSpaceRegex.test(comment) && comment.length <= this.maxCommentLength;  // [TODO] display remaining characters
  }

  public onToggleChange(value: MatSlideToggleChange): void {
    this.anonymCheck = value.checked;
  }

  public remainingCharacters(): number {
    return this.maxCommentLength - this.comment.length;
  }

  public loadFirstComments(): void {
    this.detailsService.getComment(this.is_event, (this.is_event ? this.event.id : this.location.id), true).subscribe((serverComments) => {
      this.comments = serverComments;
      this.comments.sort((a, b) => a.date < b.date ? 1 : (a.date > b.date ? -1 : 0));
      if (this.comments) {
        if (this.comments.length > 0) {
          this.firstCommentExists = true;
          this.comment1 = this.comments[0];
          console.log('comment1: ' + this.comment1.comment);
          this.comment1.anonym ? this.userName1 = 'Anonym' : this.detailsService.getUserName(this.comment1.email).subscribe((serverUser) => {
            this.userName1 = serverUser.first_name + ' ' + serverUser.last_name;});
          this.comment1.date = new Date(this.comment1.date);
          console.log('comment1.date: ' + this.comment1.date);
        }
        if (this.comments.length > 1) {
          this.secondCommentExists = true;
          this.comment2 = this.comments[1];
          console.log('comment2: ' + this.comment2.comment);
          this.comment2.anonym ? this.userName2 = 'Anonym' : this.detailsService.getUserName(this.comment2.email).subscribe((serverUser) => {
            this.userName2 = serverUser.first_name + ' ' + serverUser.last_name;});
          this.comment2.date = new Date(this.comment2.date);
        }
        if (this.comments.length > 2) {
          this.moreCommentsExist = true;
        }
      }
    });
  }

/* public getUsername(comment: CommentModel | undefined): Observable<string> {
    if (comment) {
      if (comment.anonym) {
        return 'Anonym';
      } else {
        // [TODO] get user info and return name

        this.detailsService.getUserName(comment.email).subscribe({
          next: (serverName) => {
            const first_name = JSON.parse(JSON.stringify(serverName)).first_name;
            const last_name = JSON.parse(JSON.stringify(serverName)).last_name;
            return first_name + ' ' + last_name;
          }, 
          error: (err) => {
            console.log(err);
          }
        });
      }
    } else {
      return 'test';
    }
  } */


  public goToComments(): void {
    this.router.navigate([(this.is_event ? 'events' : 'map'), (this.is_event ? this.event.id : this.location.name), 'comments']);
  }


}