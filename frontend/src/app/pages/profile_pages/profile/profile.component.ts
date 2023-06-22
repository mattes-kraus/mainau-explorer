import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserError } from 'src/app/models/user';
import { LoginService } from 'src/app/services/login.service';
import { ProfileService } from 'src/app/services/profile.service';

@Component({
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  public profile_info = UserError;
  public censoredPw = '●'.repeat(8);

  constructor(private router: Router, private loginService: LoginService, private profileService: ProfileService) { }

  async ngOnInit(): Promise<void> {
    try {
      await this.profileService.addProfileInfo();
      this.profile_info = this.profileService.profile_info;
    } catch (error) {
      // Handle any error that occurred during profile retrieval
      console.error('Error retrieving profile information:', error);
    }
  }

  logout(): void {
    this.loginService.logout().subscribe({
      next: () => this.router.navigateByUrl('/login')
    });
  }
}