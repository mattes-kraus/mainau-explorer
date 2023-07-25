import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InputService } from 'src/app/services/input.service';

@Component({
  selector: 'app-login-input',
  templateUrl: './login-input.component.html',
  styleUrls: ['./login-input.component.css']
})

export class LoginInputComponent implements OnInit {
  // register, login, password (edit profile)
  public active = '';
  // Email, old password, password, password again
  public errors = Array(4).fill(false);
  // Email taken, email and password not matching, old password wrong, passwords not matching
  // new password equals old password
  private special_errors = Array(5).fill(false);
  public email = '';
  public old_password = '';
  public password = '';
  public password_again = '';
  public censored_pw = '•'.repeat(8);
  public message = '';

  @Output() messageChange = new EventEmitter<string>();

  constructor(private route: ActivatedRoute, private inputService: InputService) { }

  ngOnInit(): void {
    this.inputService.wrong_email = '';
    this.inputService.wrong_password = '';
    this.route.url.subscribe(urlSegments => {
      this.active = urlSegments[urlSegments.length - 1].path;
    });
    // This are the values that login and register share if either was unsuccessful
    if (this.active === 'login' || this.active === 'register') {
      this.email = this.inputService.last_email;
      this.password = this.inputService.last_password;

      // It is then removed so it doesn't bounce back and forth
      this.inputService.last_email = '';
      this.inputService.last_password = '';
    }
    this.checkReady();
  }

  checkEmail(): void {
    this.errors[0] = this.inputService.checkEmail(this.email);
    // Email was already tried and taken
    if (this.active === 'register') {
      this.special_errors[0] = this.inputService.checkWrongEmail(this.email);
      if (this.special_errors[0])
        this.errors[0] = true;
    }
    // Email and password combination was already tried and wrong
    if (this.active === 'login')
      this.checkCombination();
    this.checkReady();
  }

  checkOldPassword(): void {
    this.errors[1] = this.inputService.checkPassword(this.old_password);
    // Old password was already tried and wrong
    this.special_errors[2] = this.inputService.checkWrongPassword(this.old_password);
    (this.special_errors[2]) ?
      this.errors[1] = true :
      this.compareOldCurrent();
    this.checkReady();
  }

  checkPassword(): void {
    this.errors[2] = this.inputService.checkPassword(this.password);
    // Only login has one password field, the others have repeat
    if (this.active !== 'login') {
      // Has to be checked in case it changes from passwords are the same to
      // new passwords aren't matching
      this.errors[1] = this.inputService.checkPassword(this.old_password);
      this.errors[3] = this.inputService.checkPassword(this.password_again);
      // Passwords not matching
      this.special_errors[3] = this.inputService.comparePasswords(this.password, this.password_again);
      this.special_errors[3] ?
        this.errors[2] = this.errors[3] = true : this.compareOldCurrent();
    }
    // Email and password combination was already tried and wrong
    else
      this.checkCombination();
    this.checkReady();
  }

  checkCombination(): void {
    this.special_errors[1] = (this.inputService.checkWrongEmail(this.email) && this.inputService.checkWrongPassword(this.password));
    if (this.special_errors[1])
      // Sets error color
      this.errors[0] = this.errors[2] = true;
    else {
      // Resets errors if neccessary
      this.errors[0] = this.inputService.checkEmail(this.email);
      this.errors[2] = this.inputService.checkPassword(this.password);
    }
  }

  compareOldCurrent(): void {
    if (!this.special_errors[3]) {
      this.special_errors[4] = this.inputService.compareOldCurrent(this.old_password, this.password, this.password_again);
      if (this.special_errors[4])
        this.errors[1] = this.errors[2] = this.errors[3] = true;
      else {
        this.errors[1] = this.inputService.checkPassword(this.old_password);
        this.errors[2] = this.inputService.checkPassword(this.password);
        this.errors[3] = this.inputService.checkPassword(this.password_again);
      }
    }
  }

  checkReady(): void {
    // For register
    if (this.special_errors[0])
      this.message = 'Emailadresse bereits vergeben. Anmelden?';
    // For login
    else if (this.special_errors[1])
      this.message = 'Daten stimmen nicht überein. Konto erstellen?';
    // For edit password
    else if (this.special_errors[2])
      this.message = 'Aktuelles Passwort ist falsch.';
    // For register and edit password
    else if (this.special_errors[3])
      this.message = 'Passwörter stimmen nicht überein.';
    // For edit password
    else if (this.special_errors[4])
      this.message = 'Neues Passwort darf nicht altem entsprechen.';
    else if (this.errors[0])
      this.message = 'Email nicht valide.';
    else if (this.errors[1] || this.errors[2] || this.errors[3])
      this.message = 'Passwortlänge muss zwischen 8 und 60 sein.';
    else if (this.active === 'login')
      (this.email === '' || this.password === '') ?
        this.message = 'Alle Felder müssen ausgefüllt sein.' : this.message = '&nbsp';

    else if (this.active === 'register')
      (this.email === '' || this.password === '' || this.password_again === '') ?
        this.message = 'Alle Felder müssen ausgefüllt sein.' : this.message = '&nbsp';

    else if (this.active === 'password')
      (this.old_password === '' || this.password === '' || this.password_again === '') ?
        this.message = 'Alle Felder müssen ausgefüllt sein.' : this.message = '&nbsp';
    this.messageChange.emit(this.message);
  }
}