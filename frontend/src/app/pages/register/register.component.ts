import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';

@Component({
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})

export class RegisterComponent implements OnInit {
  public button_disabled = true;
  public first_name = '';
  public last_name = '';
  public street = '';
  public house_number = '';
  public postal_number = '';
  public city = '';
  public email = '';
  public password = '';
  public password_again = '';
  public error_status = [true, true, true, true, true, true, true, true, true];
  public errorMessage= '';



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

  // not working with backend
  // TODO: what caused error?
  register(): void {
    this.loginService.register(this.first_name, this.last_name, this.street,
      this.house_number, Number(this.postal_number), this.city, this.email, this.password,
      this.password_again).subscribe({
        next: () => {
          this.errorMessage = '';

          // after successful registration -> login
          this.loginService.login(this.email, this.password).subscribe({
            next: () => {
              this.errorMessage = '';
              this.router.navigateByUrl('/map');
            },
            error: (err) => {
              this.error_status = [true, true]; // sussy sus sus
              this.errorMessage = err.error.message;
              console.error(err);
            }
          });
        },
        error: (err) => {
          this.error_status = [true, true, true, true, true, true, true, true, true];
          this.errorMessage = err.error.message;
          console.error(err);
        }
      });
  }

  
  checkReadyToRegister(): void{
    this.checkAllForNull();
    this.passwordCheck();
    this.emailCheck();
    this.plzCheck();
    this.houseNumberCheck();
    
    // check whether everything is fine
    let error_sum = false;
    
    this.error_status.forEach((value) => {
      error_sum = error_sum || value;
    });

    if(!error_sum) this.errorMessage = '';
    this.button_disabled = error_sum;
  }

  passwordCheck(): void {
    this.error_status[7] = false;
    this.error_status[8] = false;

    if(this.password.length < 8){
      this.error_status[7] = true;
      this.errorMessage = 'Passwortlänge muss >7 sein';
    }
    
    if ((this.password !== this.password_again) || this.error_status[7]) {
      this.error_status[8] = true;
      this.errorMessage = 'Passwörter stimmen nicht überein';
    }
  }

  plzCheck():void {
    this.error_status[4] = false;
    if(this.postal_number.length !== 5) {
      this.error_status[4] = true;
      this.errorMessage = 'PLZ muss 5 Zeichen haben';
    }
  }
  
  emailCheck(): void {
    this.error_status[6] = false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    this.error_status[6] = !emailRegex.test(this.email);
    if(this.error_status[6]) this.errorMessage = 'Email muss Format aaa@bb.c matchen';
  }

  houseNumberCheck():void {
    this.error_status[3] = false;
    const houseNumberRegex = /^[0-9][a-zA-Z0-9]*$/;
    this.error_status[3] = !houseNumberRegex.test(this.house_number);
    if(this.error_status[3]) this.errorMessage = 'Hausnummer muss mit Zahl anfangen und darf keine Leerzeichen enthalten';
  }

  checkAllForNull():void {
    if(this.first_name === '') this.error_status[0] = true; else this.error_status[0] = false;
    if(this.last_name === '') this.error_status[1] = true; else this.error_status[1] = false;
    if(this.street === '') this.error_status[2] = true; else this.error_status[2] = false;
    if(this.city === '') this.error_status[5] = true; else this.error_status[5] = false;
  }

}