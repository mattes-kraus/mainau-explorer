import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserError } from 'src/app/models/user';
import { LoginService } from 'src/app/services/login.service';
import { ProfileService } from 'src/app/services/profile.service';

@Component({
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  public info: User;
  public censoredPw = '●'.repeat(8);
  public postal_number = ''; // This is done to prevent '0' from showing while the page is still loading

  constructor(private router: Router, private loginService: LoginService, private profileService: ProfileService) {
    this.info = UserError;

  }

  ngOnInit(): void {
    this.profileService.getProfileInfo().subscribe({
      next: (serverInfo) => {this.info = {
        email: serverInfo.email,
        password: serverInfo.password, // will be filled with dummy value from db !!!
        first_name: serverInfo.first_name,
        last_name: serverInfo.last_name,
        street: serverInfo.street,
        house_number: serverInfo.house_number,
        city: serverInfo.city,
        postal_number: serverInfo.postal_number
      };
      this.postal_number = serverInfo.postal_number.toString();}
    });
  }

  logout(): void {
    this.loginService.logout().subscribe({
      next: () => this.router.navigateByUrl('/login')
    });
  }
}