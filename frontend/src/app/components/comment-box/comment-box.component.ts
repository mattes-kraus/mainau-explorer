import { Component, Input, OnInit } from '@angular/core';
import { CommentModel } from 'src/app/models/comment';
import { UserModel } from 'src/app/models/user';
import { DetailsService, EventModel, LocationModel } from 'src/app/services/details.service';

@Component({
  selector: 'app-comment-box',
  templateUrl: './comment-box.component.html',
  styleUrls: ['./comment-box.component.css']
})

export class CommentBoxComponent implements OnInit {
  @Input() comment!: CommentModel;
  @Input() userInfos!: UserModel;
  constructor (public detailService: DetailsService) {}

  public eventInfos!: EventModel;
  public locationInfos!: LocationModel;
  public finishedLoading = false;

  ngOnInit(): void {
    if(this.comment.is_event) {
    this.detailService.getEventInfo(this.comment.event_location_id).subscribe(
      (serverInfo) => {
        this.eventInfos = serverInfo;
        this.finishedLoading = true;
      }
      );} else {
        this.detailService.getLocationInfo('', this.comment.event_location_id).subscribe(
          (serverInfo) => {
            this.locationInfos = serverInfo;
            this.finishedLoading = true;
        }
      );
    }    
  }

  formatDate(date: string) : string {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long', // Tag der Woche (z.B. Montag)
      year: 'numeric', // Jahr (z.B. 2023)
      month: 'long', // Monat (z.B. Januar)
      day: 'numeric', // Tag des Monats (z.B. 1)
      hour: 'numeric', // Stunde (z.B. 13)
      minute: 'numeric',
    };
    
    return new Date(date).toLocaleString('de-DE', options);
  }

  getName():string {
    if(this.comment.anonym) {
      return 'Anonym';
    } else {
      return this.userInfos.first_name + ' ' + this.userInfos.last_name;
    }
  }
}

