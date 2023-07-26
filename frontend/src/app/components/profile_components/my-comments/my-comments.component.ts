import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { CommentModel } from 'src/app/models/comment';
import { UserModel } from 'src/app/models/user';
import { DetailsService } from 'src/app/services/details.service';

/**
 * component for displaying all comments the logged user wrote. parent is @type {ProfileOverviewComponent}
 */
@Component({
  selector: 'app-my-comments',
  templateUrl: './my-comments.component.html',
  styleUrls: ['./my-comments.component.css']
})

export class MyCommentsComponent implements OnChanges {
  public show_more = false;
  public first_two: CommentModel[] = [];

  @Input() comments!: CommentModel[];
  @Input() profile_info!: UserModel;

  constructor(private route: Router, private detailService: DetailsService) { }

  /**
   * stellt sicher, dass die input variablen geladen sind
   * @param changes 
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['comments'] && changes['comments'].currentValue !== undefined) {
      this.first_two = this.comments.reverse().slice(0, 2);
    }
  }

  public goToComments(comment: CommentModel): void {
    if (comment.is_event) {
      this.route.navigate(['events/' + comment.event_location_id + '/comments']);
    } else {
      this.detailService.getLocationInfo('', comment.event_location_id).subscribe((serverInfo) => {
        this.route.navigate(['map/' + serverInfo.name + '/comments']);
      });
    }
  }
}
