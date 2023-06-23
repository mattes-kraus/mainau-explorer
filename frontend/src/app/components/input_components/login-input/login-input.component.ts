import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InputService } from 'src/app/services/input.service';

@Component({
  selector: 'app-login-input',
  templateUrl: './login-input.component.html'
})

export class LoginInputComponent implements OnInit {
  // register, login, password (edit profile)
  active = '';
  // Email, old password, password, password again
  errors = Array(4).fill(false);
  // Email taken, email and password not matching, old password wrong, passwords not matching
  // new password equals old password
  special_errors = Array(5).fill(false);
  email = '';
  old_password = '';
  password = '';
  password_again = '';
  pw = '•'.repeat(8);
  message = '';

  @Output() messageChange = new EventEmitter<string>();

  constructor(private route: ActivatedRoute, private inputService: InputService) { }

  ngOnInit(): void {
    this.inputService.wrong_email = '';
    this.inputService.wrong_password = '';
    this.route.url.subscribe(urlSegments => {
      this.active = urlSegments[urlSegments.length - 1].path;
    });
    if (this.active === 'login' || this.active === 'register') {
      this.email = this.inputService.last_email;
      this.password = this.inputService.last_password;
      // if (this.active === 'register')
      this.password_again = this.password;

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
    (this.active === 'hcipal') ?
      this.errors[2] = this.inputService.checkHci(this.password) :
      this.errors[2] = this.inputService.checkPassword(this.password);
    // Only login and hcipal have one password field, the others have repeat
    if (this.active !== 'login' && this.active !== 'hcipal') {
      this.errors[3] = this.inputService.checkPassword(this.password_again);
      // Passwords not matching
      this.special_errors[3] = this.inputService.comparePasswords(this.password, this.password_again);
      this.special_errors[3] ?
        this.errors[2] = this.errors[3] = true : this.compareOldCurrent();
    }
    // Email and password combination was already tried and wrong
    else if (this.active === 'login')
      this.checkCombination();
    this.checkReady();
  }

  checkCombination(): void {
    this.special_errors[1] = (this.inputService.checkWrongEmail(this.email) && this.inputService.checkWrongPassword(this.password));
    this.special_errors[1] ?
      // Sets error color
      this.errors[0] = this.errors[2] = true :
      // Resets errors if neccessary
      this.errors[0] = this.inputService.checkEmail(this.email);
    this.errors[2] = this.inputService.checkPassword(this.password);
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
    else if (this.errors[1])
      this.message = 'Passwortlänge muss zwischen 8 und 60 sein.';
    else if (this.errors[2] || this.errors[3])
      this.active === 'hcipal' ?
        this.message = 'Passwortlänge muss zwischen 20 und 60 sein.' :
        this.message = 'Passwortlänge muss zwischen 8 und 60 sein.';
    else if (this.active === 'login' || this.active === 'hcipal')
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