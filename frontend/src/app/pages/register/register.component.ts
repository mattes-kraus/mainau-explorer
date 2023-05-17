import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';

@Component({
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})

export class RegisterComponent implements OnInit {
  public first_name = '';
  public last_name = '';
  public street = '';
  public house_number = '';
  public postal_number = '';
  public city = '';
  public email = '';
  public password = '';
  public password_again = '';
  public errorMessage?= '';



  /**
   *  Wie bei den Services wird auch in den Komponenten der Konstruktor über Angular aufgerufen.
   *  D.h. wir können hier verschiedene Services spezifizieren, auf die wir Zugriff haben möchten, welche
   *  automatisch durch "Dependency injection" hier instanziiert werden.
   */
  constructor(private router: Router, private loginService: LoginService) { }

  /**
   *  Da unsere Komponente das "OnInit" Interface implementiert müssen wir eine "ngOnInit" Methhode implementieren.
   *  Diese Methode wird aufgerufen, sobald der HTML code dieser Komponente instanziiert und aufgebaut wurde
   *  (quasi wie ein zweiter Constructor, der von Angular automatisch aufgerufen wird).
   *  Weiterführende Infos gibt es hier: https://angular.io/guide/lifecycle-hooks
   */
  ngOnInit(): void {
    console.log('LandingPage initialized!');
  }

  register(): void {
    const reg = this.loginService.register(this.first_name, this.last_name, this.street,
      this.house_number, this.postal_number, this.city, this.email, this.password,
      this.password_again);
    if (reg === false) {
      document.querySelector('[label="Vorname"]')?.classList.add('error');
      document.querySelector('[label="Nachname"]')?.classList.add('error');
      document.querySelector('[label="Straße"]')?.classList.add('error');
      document.querySelector('[label="Nummer"]')?.classList.add('error');
      document.querySelector('[label="Postleitzahl"]')?.classList.add('error');
      document.querySelector('[label="Ort"]')?.classList.add('error');
      document.querySelector('[label="Email"]')?.classList.add('error');

      document.querySelector('[label="Passwort"]')?.classList.add('error');
      if((document.querySelector('[label="Passwort"]')) !== null)
      document.querySelector('[label="Passwort"]')?.querySelector('input')?.classList.add('error');

      document.querySelector('[label="Passwort Wiederholen"]')?.classList.add('error');
    }
    else
      this.router.navigateByUrl('/map');
  }
}