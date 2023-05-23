import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';
import { ProfileService, ProfileInfo } from 'src/app/services/profile.service';

@Component({
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

  public info?: ProfileInfo;

  constructor(private router: Router, private loginService: LoginService, private profileService: ProfileService) { }

  ngOnInit(): void {

  // Bei 'src/app/services/login.service' soll es einen Weg geben, die email des eingeloggten 
  // Users zu bekommen. Hier provisorisch als Funktion "getUserEmail()" genannt
  // Die Funktion soll die email des users holen
/*    
    this.loginService.getUserEmail().subscribe( {

      // next: Der Wert kam erfolgreich an!
      next: (serverEmail) => {
        this.email = serverEmail;
      },

      // error: Es gab einen Fehler
      error: (err) => {
        console.error(err);
        this.email
        = null;
      }
    });
*/

    // Daten des Users holen

    // Hier: statt 't@est.de' die email des users als Parameter mitgeben (funktioniert es einfach mit "email"?)
    this.profileService.getProfileInfo('t@est.de', '9f6c1cdc-2ec8-4371-83a9-c0128860b170').subscribe( {

      // next: Der Wert kam erfolgreich an!
      next: (serverInfo) => {
        //this.info = serverInfo;
        this.info = {
          email: JSON.parse(JSON.stringify(serverInfo)).email,
          password: JSON.parse(JSON.stringify(serverInfo)).password,
          first_name: JSON.parse(JSON.stringify(serverInfo)).first_name,
          last_name: JSON.parse(JSON.stringify(serverInfo)).last_name,
          street: JSON.parse(JSON.stringify(serverInfo)).street,
          house_number: JSON.parse(JSON.stringify(serverInfo)).house_number,
          city: JSON.parse(JSON.stringify(serverInfo)).city,
          postal_number: JSON.parse(JSON.stringify(serverInfo)).postal_number

        };
        console.log(JSON.parse(JSON.stringify(serverInfo)).email);
      },

      // error: Es gab einen Fehler
      error: (err) => {
        console.error(err);
        this.info
        = {
          email: 'error',
          password: 'error',
          first_name: 'error',
          last_name: 'error',
          street: 'error',
          house_number: 'error',
          city: 'error',
          postal_number: 0
        };
      }

    });

  }

  logout(): void {
    this.loginService.loggedIn=false;
    this.router.navigateByUrl('/login');
  }


}
