import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';
import { validate } from 'email-validator';

@Component({
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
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
  public errorMessage = '';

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
              this.errorMessage = err.error.message;
              console.error(err);
            }
          });
        },
        error: (err) => {
          this.error_status[6] = true;
          this.errorMessage = 'Emailadresse bereits vergeben.';
          console.error(err);
        }
      });
  }

  firstNameCheck(): void {
    const firstNameRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[0] = !firstNameRegex.test(this.first_name) || (this.first_name.length>60);
    this.checkReadyToRegister();
  }

  lastNameCheck(): void {
    const lastNameRegexRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[1] = !lastNameRegexRegex.test(this.last_name)|| (this.last_name.length>60);
    this.checkReadyToRegister();
  }

  streetCheck(): void {
    const streetRegex = /^[a-zA-Z0-9àáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[2] = !streetRegex.test(this.street)|| (this.street.length>60);
    this.checkReadyToRegister();
  }

  houseNumberCheck(): void {
    const houseNumberRegex = /^[1-9][a-zA-Z0-9]*$/;
    this.error_status[3] = !houseNumberRegex.test(this.house_number)|| (this.house_number.length>60);
    this.checkReadyToRegister();
  }

  plzCheck(): void {
    this.error_status[4] = this.postal_number.length !== 5;
    this.checkReadyToRegister();
  }

  cityCheck(): void {
    const cityRegex = /^[a-zA-ZàáâäãåąčćęèéêëėįìíîïłńòóôöõøùúûüųūÿýżźñçčšžÀÁÂÄÃÅĄĆČĖĘÈÉÊËÌÍÎÏĮŁŃÒÓÔÖÕØÙÚÛÜŲŪŸÝŻŹÑßÇŒÆČŠŽ∂ð ,.'-]+$/u;
    this.error_status[5] = !cityRegex.test(this.city)|| (this.city.length>60);
    this.checkReadyToRegister();
  }

  emailCheck(): void {
    this.error_status[6] = !validate(this.email)|| (this.email.length>60);
    this.checkReadyToRegister();
  }

  passwordCheck(): void {
    this.error_status[7] = (this.password.length < 8) || (this.password_again !== '' && this.password !== this.password_again) || (this.password.length>60);
    this.error_status[8] = (this.password_again !== '' && this.password !== this.password_again);
    this.checkReadyToRegister();
  }

  passwordAgainCheck(): void {
    this.error_status[7] = (this.password !== this.password_again) || !(this.password.length > 7) || (this.password.length>60);
    this.error_status[8] = (this.password !== this.password_again);
    this.checkReadyToRegister();
  }

  /**
   * Checks first, if there are any errors left, error message prioritises top, then left
   * Then it checks if all fields are filled in, if they are the button becomes clickable
   */
  checkReadyToRegister(): void {
    if (this.error_status[0]) {
      this.errorMessage = 'Vorname nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.errorMessage = 'Nachname nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[2]) {
      this.errorMessage = 'Straße nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[3]) {
      this.errorMessage = 'Hausnummer muss mit Zahl anfangen und darf keine Leerzeichen enthalten.';
      this.button_disabled = true;
    }
    else if (this.error_status[4]) {
      this.errorMessage = 'PLZ muss 5 Zahlen haben.';
      this.button_disabled = true;
    }
    else if (this.error_status[5]) {
      this.errorMessage = 'Ort nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[6]) {
      this.errorMessage = 'Email nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[7] && this.error_status[8]) {
      this.errorMessage = 'Passwörter stimmen nicht überein.';
      this.button_disabled = true;
    }
    else if (this.error_status[7]) {
      this.errorMessage = 'Passwortlänge muss zwischen 8 und 50 sein.';
      this.button_disabled = true;
    }
    else if ((this.first_name === '') || (this.last_name === '') || (this.street === '')
      || (this.house_number === '') || (this.postal_number === '') || (this.city === '')
      || (this.email === '') || (this.password === '') || (this.password_again === '')) {
      this.errorMessage = '';
      this.button_disabled = true;
    }
    else {
      this.errorMessage = '';
      this.button_disabled = false;
    }
  }
}
