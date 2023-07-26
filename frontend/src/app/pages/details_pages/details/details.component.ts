import { AfterViewChecked, Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DetailsService, EventError, LocationError } from 'src/app/services/details.service';
import { firstValueFrom } from 'rxjs';
import { NgxStarsComponent } from 'ngx-stars';
import { MatDialog } from '@angular/material/dialog';
import { RatingModel } from 'src/app/models/rating';
import { RatingDialogComponent } from 'src/app/components/details_components/rating-dialog/rating-dialog.component';
import { ProfileService, UserModel, UserError } from 'src/app/services/profile.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { CommentModel } from 'src/app/models/comment';

@Component({
  selector: 'app-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.css']
})

export class DetailsComponent implements OnInit, AfterViewChecked {
  private number_regex = /^[0-9]+$/;
  public is_event = false;
  public event = EventError;
  public location = LocationError;
  public finished_loading = false;
  public ratings!: RatingModel[];
  public rating_info = { total: 0, mean: NaN };
  public email?: string;
  public my_rating!: number;
  public comment = '';
  public profile_info = UserError;
  public anonym_check = false;
  public max_comment_length = 300;
  public comments?: CommentModel[] = [];
  public first_comment?: CommentModel;
  public second_comment?: CommentModel;
  public first_comment_exists = false;
  public second_comment_exists = false;
  public more_comments_exist = false;
  public post_clicked = false;
  private modified_comments = false;
  public negative = false;

  @ViewChild('ratingInput') starsInputComponent!: NgxStarsComponent;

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
      this.is_event = this.number_regex.test(urlSegments[urlSegments.length - 1].path);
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

    this.location = await firstValueFrom(this.detailsService.getLocationInfo(this.location.name, -1));

    this.detailsService.getRating(this.is_event, (this.is_event ? this.event.id : this.location.id), false).subscribe((serverRatingList) => {
      // initialize rating list containing all ratings
      this.ratings = serverRatingList;
      this.rating_info = this.detailsService.calcRatingsInfo(this.ratings);
      // initialize given rating of current email address
      this.profileService.getProfileInfo().subscribe((profile: UserModel) => {
        this.email = profile.email;
        this.updateOwnRating();
        this.starsInputComponent.setRating(this.my_rating);
      });
    });
    this.loadFirstComments();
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
   * This is for the pop up where the user can rate the event/location
   */
  public openDialog(init_rating: number): void {
    if (init_rating < 1) {
      init_rating = 1;
      this.starsInputComponent.setRating(1);
    }

    const dialog_ref = this.dialog.open(RatingDialogComponent, {
      height: '30%',
      width: '85%',
      autoFocus: false,
      data: {
        name: (this.is_event ? this.detailsService.filterTitle(this.event.title) : this.location.name),
        initRating: init_rating,
        inputComponent: this.starsInputComponent
      }
    });

    this.router.events.subscribe(() => {
      dialog_ref.close();
    });

    dialog_ref.afterClosed().subscribe((result: { stars: number, anonym: boolean } | undefined = undefined) => {
      console.log(result);
      const givenRating = result;
      if (givenRating === undefined) this.starsInputComponent.setRating(this.my_rating);
      else {
        this.detailsService.insertRating(this.is_event, (this.is_event ? this.event.id : this.location.id), false, givenRating['stars'], givenRating['anonym']).subscribe(
          (response) => {
            if (response) {
              this.detailsService.getRating(this.is_event, (this.is_event ? this.event.id : this.location.id), false).subscribe((serverInfo) => {
                this.ratings = serverInfo;
                this.detailsService.calcRatingsInfo(this.ratings);
                this.my_rating = givenRating['stars'];
                this.snackBar.open('Deine Bewertung von ' + this.my_rating + ((this.my_rating === 1) ? ' Stern' : ' Sternen') + ' wurde eingereicht!', undefined, { verticalPosition: 'top', duration: 3000 });
                this.rating_info = this.detailsService.calcRatingsInfo(this.ratings);
              });
            }
          });
      }
    });
  }

  public updateOwnRating(): void {
    this.ratings.forEach(rating => {
      if (rating.email === this.email && rating.is_event === this.is_event && rating.event_location_id === (this.is_event ? this.event.id : this.location.id)) {
        this.my_rating = rating.stars;
      }
    });
    if (this.my_rating === undefined) {
      this.my_rating = 0;
    }
  }

  public async postComment(): Promise<void> {
    this.post_clicked = true;
    if (this.isValid(this.comment)) {
      console.log('Trying to post comment...');
      try {
        await this.profileService.addProfileInfo();
        this.profile_info = this.profileService.profile_info;
      } catch (error) {
        console.error('Error retrieving profile information:', error);
      }
      // in_reply_to is null, because this comment is not a reply to another comment
      const trimmedComment = this.comment.trim();
      this.detailsService.postComment(this.profile_info.email, trimmedComment, this.is_event, this.is_event ? this.event.id : this.location.id, this.anonym_check, null, true).subscribe({
        next: () => {
          this.comment = '';
          console.log('comment posted successfully');
          this.snackBar.open('Dein Kommentar wurde erfolgreich geteilt!', undefined, { verticalPosition: 'top', duration: 3000 });
          this.loadFirstComments(); // Comments should be refreshed
          this.post_clicked = false;
        },
        error: (err) => {
          console.log(err);
          this.post_clicked = false;
        }
      });
    }
    else {
      this.post_clicked = false;
      this.snackBar.open('Bitte gib einen validen Kommentar ein!', undefined, { verticalPosition: 'top', duration: 3000 });
    }
  }

  public isValid(comment: string): boolean {
    const whiteSpaceRegex = /.*\S.*/;
    return comment !== '' && whiteSpaceRegex.test(comment) && comment.length <= this.max_comment_length;  // [TODO] display remaining characters
  }

  public onToggleChange(value: MatSlideToggleChange): void {
    this.anonym_check = value.checked;
  }

  public remainingCharacters(): number {
    const remaining = this.max_comment_length - this.comment.length;
    this.negative = remaining < 0;
    return Math.abs(remaining);
  }

  public loadFirstComments(): void {
    this.detailsService.getComment(this.is_event, (this.is_event ? this.event.id : this.location.id), true).subscribe({
      next: (serverComments) => {
        this.comments = serverComments;
        this.comments.sort((a, b) => a.date < b.date ? 1 : (a.date > b.date ? -1 : 0));
        if (this.comments) {
          if (this.comments.length > 0) {
            this.first_comment_exists = true;
            this.first_comment = this.comments[0];
            this.first_comment.date = new Date(this.first_comment.date);
          }
          if (this.comments.length > 1) {
            this.second_comment_exists = true;
            this.second_comment = this.comments[1];

            this.second_comment.date = new Date(this.second_comment.date);
          }
          if (this.comments.length > 2) {
            this.more_comments_exist = true;
          }
        }
        this.modified_comments = false;
      }
    });
  }

  // For showing and hiding long comments
  public async ngAfterViewChecked(): Promise<void> {
    if (this.modified_comments) {
      return;
    }

    const comment_divs = document.getElementsByClassName('comment-div');
    if (comment_divs.length === 0) {
      return;
    }

    for (let i = 0; i < comment_divs.length; i++) {
      comment_divs[i].children[0].className = 'comment-expanded';
      const computed_style = getComputedStyle(comment_divs[i].children[0]);
      const line_height = parseFloat(computed_style.lineHeight);
      const height = parseFloat(computed_style.height);
      const amount_lines = Math.round(height / line_height);
      const more_element = comment_divs[i].children[1] as HTMLElement;
      if (amount_lines > 2) {
        comment_divs[i].children[0].className = 'comment-hidden';
        more_element.style.display = 'block';
      } else {
        comment_divs[i].children[0].className = 'comment-expanded';
        more_element.style.display = 'none';
      }
    }

    this.modified_comments = true;

  }

  public goToComments(): void {
    this.router.navigate([(this.is_event ? 'events' : 'map'), (this.is_event ? this.event.id : this.location.name), 'comments']);
  }

  public expand(more_ref: HTMLElement, comment_ref: HTMLElement): void {
    more_ref.style.display = 'none';
    comment_ref.className = 'comment-expanded';
  }
}