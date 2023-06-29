import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';
import { ProfileService, UserError } from 'src/app/services/profile.service';

@Component({
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  public profile_info = UserError;
  public censoredPw = '•'.repeat(8);
  public finished_loading = false;

  constructor(private router: Router, private loginService: LoginService, private profileService: ProfileService) { }

  public async ngOnInit(): Promise<void> {
    try {
      await this.profileService.addProfileInfo();
      this.profile_info = this.profileService.profile_info;
    } catch (error) {
      console.error('Error retrieving profile information:', error);
    }
    this.finished_loading = true;
  }

  public logout(): void {
    this.loginService.logout().subscribe({
      next: () => this.router.navigateByUrl('/login')
    });
  }
}