import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DetailsService, EventError, LocationError } from 'src/app/services/details.service';
import { firstValueFrom } from 'rxjs';
import { NgxStarsComponent } from 'ngx-stars';
import { RatingModel } from 'src/app/models/rating';
import { ProfileService, UserError } from 'src/app/services/profile.service';

@Component({
  selector: 'app-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.css']
})

export class DetailsComponent implements OnInit {

  @ViewChild(NgxStarsComponent)
  starsComponent!: NgxStarsComponent;

  private numberRegex = /^[0-9]+$/;
  public is_event = false;
  public event = EventError;
  public location = LocationError;
  public finished_loading = false;
  public ratings!: RatingModel[];
  public ratingMean = 0;
  public n_ratings = 0;
  public comment = '';
  public profile_info = UserError;
  public anonymCheck = false;

  constructor(private route: ActivatedRoute, public detailsService: DetailsService, private sanitizer: DomSanitizer, private profileService: ProfileService) { }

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

    this.location = await firstValueFrom(this.detailsService.getLocationInfo(this.location.name));
    this.finished_loading = true;

    this.detailsService.getRating(this.is_event, (this.is_event ? this.event.id : this.location.id), false).subscribe((serverInfo) => {
      this.ratings = serverInfo;
      this.n_ratings = this.calcMean();
    });


  }

  /**
* This is used to have the locations html appear on the page without problems
*/
  public safeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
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
      this.starsComponent.setRating(this.ratingMean);
    } catch (error) {
    }
    return count;
  }

  public async postComment(): Promise<void> {
    console.log('trying to post comment...');
    try {
      await this.profileService.addProfileInfo();
      this.profile_info = this.profileService.profile_info;
    } catch (error) {
      console.error('Error retrieving profile information:', error);
    }
    this.finished_loading = true;
    // inreplyto is -1, because this comment is not a reply to another comment
    console.log('anonymCheck: ' + this.anonymCheck);
    this.detailsService.postComment(this.profile_info.email, this.comment, true, this.event.id, this.anonymCheck, -1, true).subscribe(); 
  }


}