import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';
import { validate } from 'email-validator';

@Component({
  templateUrl: './register.component.html'
})

export class RegisterComponent {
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
  public error_message = '&nbsp';
  public button_disabled = true;

  constructor(private router: Router, private loginService: LoginService) { }

  /**
   * Sending user data to backend, if successful the user is then logged in
   * If backend sends back error it should be because of an already used email-adress,
   * since all other checks are done in frontend
   */
  register(): void {
    this.loginService.register(this.first_name, this.last_name, this.street,
      this.house_number, Number(this.postal_number), this.city, this.email, this.password).subscribe({
        next: () => {
          this.loginService.login(this.email, this.password).subscribe({
            next: () => {
              this.router.navigateByUrl('/map');
            },
            error: (err) => {
              this.router.navigateByUrl('/login');
              console.error(err);
            }
          });
        },
        error: (err) => {
          this.error_status[6] = true;
          this.error_message = 'Emailadresse bereits vergeben.';
          console.error(err);
        }
      });
  }

  firstNameCheck(): void {
    const first_nameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[0] = !first_nameRegex.test(this.first_name) || this.first_name.length > 60;
    this.checkReadyToRegister();
  }

  lastNameCheck(): void {
    const last_nameRegexRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[1] = !last_nameRegexRegex.test(this.last_name) || this.last_name.length > 60;
    this.checkReadyToRegister();
  }

  streetCheck(): void {
    const streetRegex = /^[a-zA-Z0-9àáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[2] = !streetRegex.test(this.street) || this.street.length > 60;
    this.checkReadyToRegister();
  }

  houseNumberCheck(): void {
    const houseNumberRegex = /^[1-9][a-zA-Z0-9]*$/;
    this.error_status[3] = !houseNumberRegex.test(this.house_number) || this.house_number.length > 60;
    this.checkReadyToRegister();
  }

  postalNumberCheck(): void {
    this.error_status[4] = this.postal_number.length !== 5;
    this.checkReadyToRegister();
  }

  cityCheck(): void {
    const cityRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[5] = !cityRegex.test(this.city) || this.city.length > 60;
    this.checkReadyToRegister();
  }

  emailCheck(): void {
    this.error_status[6] = !validate(this.email) || this.email.length > 60;
    this.checkReadyToRegister();
  }

  passwordCheck(): void {
    this.error_status[7] = (this.password.length < 8) || this.password.length > 60 || (this.password_again !== '' && this.password !== this.password_again);
    this.error_status[8] = (this.password_again !== '' && this.password !== this.password_again);
    this.checkReadyToRegister();
  }

  passwordAgainCheck(): void {
    this.error_status[7] = (this.password !== this.password_again) || !(this.password.length > 7);
    this.error_status[8] = (this.password !== this.password_again);
    this.checkReadyToRegister();
  }

  /**
   * Checks first, if there are any errors left, error message prioritises top, then left
   * Then it checks if all fields are filled in, if they are the button becomes clickable
   */
  checkReadyToRegister(): void {
    if (this.error_status[0]) {
      this.error_message = 'Vorname nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.error_message = 'Nachname nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[2]) {
      this.error_message = 'Straße nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[3]) {
      this.error_message = 'Hausnummer muss mit einer Zahl anfangen und darf keine Leerzeichen enthalten.';
      this.button_disabled = true;
    }
    else if (this.error_status[4]) {
      this.error_message = 'PLZ muss 5 Zahlen haben.';
      this.button_disabled = true;
    }
    else if (this.error_status[5]) {
      this.error_message = 'Ort nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[6]) {
      this.error_message = 'Email nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[7] && this.error_status[8]) {
      this.error_message = 'Passwörter stimmen nicht überein.';
      this.button_disabled = true;
    }
    else if (this.error_status[7]) {
      this.error_message = 'Passwortlänge muss zwischen 8 und 50 sein.';
      this.button_disabled = true;
    }
    else if ((this.first_name === '') || (this.last_name === '') || (this.street === '')
      || (this.house_number === '') || (String(this.postal_number) === '') || (this.city === '')
      || (this.email === '') || (this.password === '') || (this.password_again === '')) {
      this.error_message = '&nbsp';
      this.button_disabled = true;
    }
    else {
      this.error_message = '&nbsp';
      this.button_disabled = false;
    }
  }
}