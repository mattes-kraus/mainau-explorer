import { Component, Input, OnInit } from '@angular/core';
import { CommentModel } from 'src/app/models/comment';
import { UserModel } from 'src/app/models/user';
import { DetailsService, EventModel, LocationModel } from 'src/app/services/details.service';

@Component({
  selector: 'app-comment-box',
  templateUrl: './comment-box.component.html',
  styleUrls: ['./comment-box.component.css']
})

/**
 * This is the Component on the myProfile > myComments Page
 */
export class CommentBoxComponent implements OnInit {
  public event_infos!: EventModel;
  public location_infos!: LocationModel;
  public finished_loading = false;

  @Input() comment!: CommentModel;
  @Input() user_infos!: UserModel;

  constructor(public detailService: DetailsService) { }

  ngOnInit(): void {
    if (this.comment.is_event) {
      this.detailService.getEventInfo(this.comment.event_location_id).subscribe(
        (serverInfo) => {
          this.event_infos = serverInfo;
          this.finished_loading = true;
        }
      );
    } else {
      this.detailService.getLocationInfo('', this.comment.event_location_id).subscribe(
        (serverInfo) => {
          this.location_infos = serverInfo;
          this.finished_loading = true;
        }
      );
    }
  }

  formatDate(date: string): string {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    };

    return new Date(date).toLocaleString('de-DE', options);
  }

  getName(): string {
    if (this.comment.anonym) {
      return 'Anonym';
    } else {
      return this.user_infos.first_name + ' ' + this.user_infos.last_name;
    }
  }
}

