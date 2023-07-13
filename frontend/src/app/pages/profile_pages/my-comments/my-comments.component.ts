import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CommentModel } from 'src/app/models/comment';
import { UserModel } from 'src/app/models/user';

@Component({
  selector: 'app-my-comments',
  templateUrl: './my-comments.component.html',
  styleUrls: ['./my-comments.component.css']
})
export class MyCommentsComponent implements OnInit, OnChanges {
  
  ngOnInit(): void {
    this.shownComments = [];  
  }

  @Input() comments!: CommentModel[];
  @Input() profile_info!: UserModel;
  
  /**
   * stellt sicher, dass die input variablen geladen sind
   * @param changes 
   */
  ngOnChanges(changes: SimpleChanges) : void{
    if (changes['comments'] && changes['comments'].currentValue !== undefined) {
      this.shownComments  = this.comments.slice(0,2);
    }
  }

  public showMore = false;
  public shownComments! : CommentModel[];
  
  
}
