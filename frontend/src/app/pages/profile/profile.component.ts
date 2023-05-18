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
    this.profileService.getProfileInfo('t@est.de').subscribe( {

      // next: Der Wert kam erfolgreich an!
      next: (serverInfo) => {
        this.info = serverInfo;
      },

      // error: Es gab einen Fehler
      error: (err) => {
        console.error(err);
        this.info
        = {
          email: 'error',
          passwort: 'error',
          first_name: 'error',
          last_name: 'error',
          street: 'error',
          house_number: 'error',
          city: 'error',
          postal_number: 0,
          country: 'error'
        };
      }

    });

  }

  logout(): void {
    this.loginService.loggedIn=false;
    this.router.navigateByUrl('/login');
  }


}
