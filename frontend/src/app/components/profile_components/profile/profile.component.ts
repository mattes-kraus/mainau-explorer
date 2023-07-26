import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CommentModel } from 'src/app/models/comment';
import { LoginService, UserModel } from 'src/app/services/login.service';
import { ProfileService, UserError } from 'src/app/services/profile.service';

@Component({
  selector: 'app-profile-component',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})

/**
 * component for displaying user infos on profile page. parent is @type {ProfileOverviewComponent} 
 */
export class ProfileComponent implements OnChanges {
  public censored_pw = '•'.repeat(8);
  public finished_loading = false;

  @Input() user_info!: UserModel;
  @Input() comments: CommentModel[] = [];
  @Output() user_infoChange = new EventEmitter<UserModel>();

  constructor(private router: Router, private loginService: LoginService, private profileService: ProfileService) { }

  ngOnChanges(): void {
    if ((this.comments && this.comments !== undefined) &&
      (this.user_info && this.user_info !== undefined)) {
      this.finished_loading = true;
    }
  }

  public logout(): void {
    this.loginService.logout().subscribe({
      next: () => {
        this.profileService.profile_info = UserError;
        this.router.navigateByUrl('/login');
      }
    });
  }
}