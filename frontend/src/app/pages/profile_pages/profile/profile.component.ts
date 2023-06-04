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
  public censoredPw?: string;

  constructor(private router: Router, private loginService: LoginService, private profileService: ProfileService) {
    this.info = UserError;
  }

  ngOnInit(): void {
    this.profileService.getProfileInfo().subscribe({
      next: (serverInfo) => this.info = {
        email: JSON.parse(JSON.stringify(serverInfo)).email,
        password: JSON.parse(JSON.stringify(serverInfo)).password, // will be filled with dummy value from db !!!
        first_name: JSON.parse(JSON.stringify(serverInfo)).first_name,
        last_name: JSON.parse(JSON.stringify(serverInfo)).last_name,
        street: JSON.parse(JSON.stringify(serverInfo)).street,
        house_number: JSON.parse(JSON.stringify(serverInfo)).house_number,
        city: JSON.parse(JSON.stringify(serverInfo)).city,
        postal_number: JSON.parse(JSON.stringify(serverInfo)).postal_number
      }
    });
    this.censoredPw = '●'.repeat(8);
  }

  logout(): void {
    this.loginService.logout().subscribe({
      next: () => this.router.navigateByUrl('/login')
    });
  }
}