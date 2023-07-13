import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { CommentModel } from 'src/app/models/comment';
import { UserModel } from 'src/app/models/user';
import { DetailsService } from 'src/app/services/details.service';

@Component({
  selector: 'app-my-comments',
  templateUrl: './my-comments.component.html',
  styleUrls: ['./my-comments.component.css']
})
export class MyCommentsComponent implements OnInit, OnChanges {
  
  constructor(private route: Router, private detailService: DetailsService) {}

  ngOnInit(): void {
    this.firstTwoComments = [];  
  }

  @Input() comments!: CommentModel[];
  @Input() profile_info!: UserModel;
  
  /**
   * stellt sicher, dass die input variablen geladen sind
   * @param changes 
   */
  ngOnChanges(changes: SimpleChanges) : void{
    console.log('yeah');
    if (changes['comments'] && changes['comments'].currentValue !== undefined) {
      this.firstTwoComments  = this.comments.reverse().slice(0,2);
      // sort((a,b) => {return a.date.toISOString().localeCompare(b.date.toISOString());})
    }
  }

  public showMore = false;
  public firstTwoComments! : CommentModel[];
  
  public goToComments(comment: CommentModel): void {
    if(comment.is_event) {
      this.route.navigate(['events/' + comment.event_location_id + '/comments']);
    } else {
      this.detailService.getLocationInfo('', comment.event_location_id).subscribe((serverInfo) => {
        this.route.navigate(['map/' + serverInfo.name + '/comments']);
      });
    }
  }
}
