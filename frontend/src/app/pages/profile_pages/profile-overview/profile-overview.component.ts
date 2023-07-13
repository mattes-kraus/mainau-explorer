import { Component, OnInit } from '@angular/core';
import { CommentModel } from 'src/app/models/comment';
import { UserError, UserModel } from 'src/app/models/user';
import { CommentService } from 'src/app/services/comment.service';
import { ProfileService } from 'src/app/services/profile.service';

@Component({
  selector: 'app-profile-overview',
  templateUrl: './profile-overview.component.html',
  styleUrls: ['./profile-overview.component.css']
})
export class ProfileOverviewComponent implements OnInit {

  public profile_info!: UserModel;
  public comments: CommentModel[] = [];

  constructor(private profileService: ProfileService, private commentService: CommentService) { }

  public async ngOnInit(): Promise<void> {
    // init profile
    try {
      await this.profileService.addProfileInfo();
      this.profile_info = this.profileService.profile_info;
    } catch (error) {
      console.error('Error retrieving profile information:', error);
    }

    // init comments
    this.commentService.retrieveComments().subscribe(
      (serverInfo) => {
        this.comments = serverInfo;
        console.log(this.comments);
    });    
  }
}
