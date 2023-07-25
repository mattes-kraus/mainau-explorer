import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NameInputComponent } from 'src/app/components/input_components/name-input/name-input.component';
import { AddressInputComponent } from 'src/app/components/input_components/address-input/address-input.component';
import { LoginInputComponent } from 'src/app/components/input_components/login-input/login-input.component';
import { InputService } from 'src/app/services/input.service';
import { LoginService, UserError } from 'src/app/services/login.service';

@Component({
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})

export class RegisterComponent {
  private user = UserError;
  public any_error = false;
  public message = 'Alle Felder müssen ausgefüllt sein.';
  public name_message = 'Alle Felder müssen ausgefüllt sein.';
  public address_message = 'Alle Felder müssen ausgefüllt sein.';
  public login_message = 'Alle Felder müssen ausgefüllt sein.';
  public password_message = 'Alle Felder müssen ausgefüllt sein.';

  @ViewChild('nameInput', { static: false }) nameInput!: NameInputComponent;
  @ViewChild('addressInput', { static: false }) addressInput!: AddressInputComponent;
  @ViewChild('loginInput', { static: false }) loginInput!: LoginInputComponent;

  constructor(private router: Router, private loginService: LoginService, private inputService: InputService) { }

  /**
   * Sending user data to backend, if successful the user is then logged in
   * If backend sends back error it should be because of an already used email-adress,
   * since all other checks are done in frontend
   */
  public register(): void {
    if (this.message === '&nbsp') {
      const { first_name, last_name } = this.nameInput;
      const { street, house_number, city } = this.addressInput;
      const postal_number = Number(this.addressInput.postal_number);
      const { email, password } = this.loginInput;
      this.user = { first_name, last_name, street, house_number, postal_number, city, email, password };
      this.loginService.register(this.user).subscribe({
        next: () => {
          this.inputService.wrong_email = '';
          this.loginService.login(email, password).subscribe({
            next: () => this.router.navigateByUrl('/map'),
            error: () => this.router.navigateByUrl('/login')
          });
        },
        error: (err) => {
          this.any_error = true;
          const errorRegex = /^Error occurred while trying to proxy/;
          if (errorRegex.test(err.error)) {
            this.message = 'Backend error.';
          }
          else {
            this.inputService.last_email = email;
            this.inputService.last_password = password;
            this.inputService.wrong_email = email;
            this.loginInput.checkEmail();
          }
        }
      });
    }
  }

  /**
   * With this we can assign priority to the components:
   * Show name errors first, then address errors, then login errors
   * Email address taken is the most important error
   */
  public handleMessages(): void {
    if (this.login_message === 'Emailadresse bereits vergeben. Anmelden?')
      this.message = 'Emailadresse bereits vergeben. Anmelden?';

    else {
      const messages = [this.name_message, this.address_message, this.login_message];
      const error_messages = messages.filter(mess => mess !== 'Alle Felder müssen ausgefüllt sein.'
        && mess !== '&nbsp');

      if (error_messages[0] !== undefined)
        this.message = error_messages[0];
      else if (messages.includes('Alle Felder müssen ausgefüllt sein.'))
        this.message = 'Alle Felder müssen ausgefüllt sein.';
      else
        this.message = '&nbsp';
    }
  }
}