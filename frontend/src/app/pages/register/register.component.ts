import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserError } from 'src/app/models/user';
import { InputService } from 'src/app/services/input.service';
import { LoginService } from 'src/app/services/login.service';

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
  public user = UserError;
  public error_status = [false, false, false, false, false, false, false, false, false];
  public error = false;
  public message = 'Alle Felder müssen ausgefüllt sein.';
  public button_disabled = true;
  public email_taken = false;

  constructor(private router: Router, private loginService: LoginService, private inputService: InputService) { }

  /**
   * Sending user data to backend, if successful the user is then logged in
   * If backend sends back error it should be because of an already used email-adress,
   * since all other checks are done in frontend
   */
  register(): void {
    if (!this.button_disabled) {
      const { first_name, last_name, street, house_number, postal_number, city, email, password } = this;
      this.user = { first_name, last_name, street, house_number, postal_number, city, email, password };
      this.loginService.register(this.user).subscribe({
        next: () => {
          this.loginService.login(this.email, this.password).subscribe({
            next: () => this.router.navigateByUrl('/map'),
            error: () => this.router.navigateByUrl('/login')
          });
        },
        error: (err) => {
          const errorRegex = /^Error occurred while trying to proxy/;
          if (errorRegex.test(err.error)) {
            this.error = true;
            this.message = 'Backend error.';
          }
          else {
            this.error_status[6] = true;
            this.email_taken = true;
            this.message = 'Emailadresse bereits vergeben.';
            this.checkReady();
          }
        }
      });
    }
  }

  passwordCheck(type: string, value: string, pos: number): void {
    this.error_status[7] = this.password !== this.password_again && this.password !== '' && this.password_again !== '';
    this.error_status[8] = this.error_status[7] = this.password !== this.password_again && this.password !== '' && this.password_again !== '';
    if (!this.error_status[pos])
      this.error_status[pos] = this.inputService.check(type, value);
    this.checkReady();
  }

  check(type: string, value: string, pos: number): void {
    this.error_status[pos] = this.inputService.check(type, value);
    this.checkReady();
  }

  /**
   * Checks first, if there are any errors left, error message prioritises top, then left
   * Then it checks if all fields are filled in, if they are the button becomes clickable
   */
  checkReady(): void {
    (this.error_status.some((e) => e === true)) ?
      this.error = true : this.error = false;
    if (this.error_status[0]) {
      this.message = 'Vorname nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.message = 'Nachname nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[2]) {
      this.message = 'Straße nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[3]) {
      this.message = 'Hausnummer muss mit einer Zahl anfangen und darf keine Leerzeichen enthalten.';
      this.button_disabled = true;
    }
    else if (this.error_status[4]) {
      this.message = 'PLZ muss 5 Zahlen haben.';
      this.button_disabled = true;
    }
    else if (this.error_status[5]) {
      this.message = 'Ort nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[6]) {
      this.email_taken ? this.message = 'Emailadresse bereits vergeben.' : this.message = 'Email nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[7] || this.error_status[8]) {
      if ((this.password !== this.password_again) && (this.password !== '') && (this.password_again !== ''))
        this.message = 'Passwörter stimmen nicht überein.';
      else
        this.message = 'Passwortlänge muss zwischen 8 und 60 sein.';
      this.button_disabled = true;
    }
    else if ((this.first_name === '') || (this.last_name === '') || (this.street === '')
      || (this.house_number === '') || (String(this.postal_number) === '') || (this.city === '')
      || (this.email === '') || (this.password === '') || (this.password_again === '')) {
      this.message = 'Alle Felder müssen ausgefüllt sein.';
      this.button_disabled = true;
    }
    else {
      this.message = '&nbsp';
      this.button_disabled = false;
    }
  }
}