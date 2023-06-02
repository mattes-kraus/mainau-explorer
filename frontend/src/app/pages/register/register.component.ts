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
  public error_status = [false, false, false, false, false, false, false, false, false];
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
          // test
          console.log('registercomponent.ts: '+this.password);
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

  firstNameCheck(): void {

    const firstNameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[0] = !firstNameRegex.test(this.first_name);
    this.checkReadyToRegister();
  }

  lastNameCheck(): void {
    const lastNameRegexRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[1] = !lastNameRegexRegex.test(this.last_name);
    this.checkReadyToRegister();
  }

  streetCheck(): void {
    const streetRegex = /^[a-zA-Z0-9àáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[2] = !streetRegex.test(this.street);
    this.checkReadyToRegister();
  }

  houseNumberCheck():void {
    const houseNumberRegex = /^[1-9][a-zA-Z0-9]*$/;
    this.error_status[3] = !houseNumberRegex.test(this.house_number);
    this.checkReadyToRegister();
  }

  plzCheck():void {
    this.error_status[4] = this.postal_number.length !== 5;
    this.checkReadyToRegister();
    }


  cityCheck(): void {
    const cityRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[5]=!cityRegex.test(this.city);
    this.checkReadyToRegister();
  }


  emailCheck(): void {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    this.error_status[6] = !emailRegex.test(this.email);
    this.checkReadyToRegister();
  }

  passwordCheck(): void {
    this.error_status[7] = (this.password.length < 8)||(this.password_again !== '' && this.password !== this.password_again);
    this.error_status[8] = (this.password_again !== '' && this.password !== this.password_again);
    this.checkReadyToRegister();
}


  passwordAgainCheck(): void {
    this.error_status[7] = (this.password !== this.password_again)||!(this.password.length > 7);
    this.error_status[8] = (this.password !== this.password_again);
    this.checkReadyToRegister();
  }

  checkReadyToRegister(): void{
    //first checking, if there are any errors left.
    if(this.error_status[0]){
      this.errorMessage = 'Vorname nicht valide.';
      this.button_disabled = true;
    }
    else if(this.error_status[1]){
      this.errorMessage = 'Nachname nicht valide.';
      this.button_disabled = true;
    }
    else if(this.error_status[2]){
      this.errorMessage = 'Straße nicht valide.';
      this.button_disabled = true;
    }
    else if(this.error_status[3]){
      this.errorMessage = 'Hausnummer muss mit Zahl anfangen und darf keine Leerzeichen enthalten';
      this.button_disabled = true;
    }
    else if(this.error_status[4]){
      this.errorMessage = 'PLZ muss 5 Zahlen haben';
      this.button_disabled = true;
    }
    else if(this.error_status[5]){
      this.errorMessage = 'Ort nicht valide.';
      this.button_disabled = true;
    }
    else if(this.error_status[6]){
      this.errorMessage = 'Email muss Format aaa@bb.c matchen';
      this.button_disabled = true;
    }
    else if(this.error_status[7]&&this.error_status[8]){
      this.errorMessage = 'Passwörter stimmen nicht überein';
      this.button_disabled = true;
    }
    else if(this.error_status[7]){
      this.errorMessage = 'Passwortlänge muss >7 sein';
      this.button_disabled = true;
    }
     // checks if all fields are filled in
    else if((this.first_name === '')||(this.last_name === '')||(this.street === '')||(this.house_number === '')||(this.postal_number === '')
    ||(this.city === '')||(this.email === '')||(this.password === '')||(this.password_again === '')){
      this.errorMessage = '';
      this.button_disabled = true;
    }
    else {
      this.errorMessage = '';
      this.button_disabled = false;
    }

}
}