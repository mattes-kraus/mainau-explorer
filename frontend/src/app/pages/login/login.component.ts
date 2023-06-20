import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { InputService } from 'src/app/services/input.service';
import { LoginService } from 'src/app/services/login.service';

@Component({
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  public email = '';
  public password = '';
  public error_status = [false, false];
  public error = false;
  public message = 'Alle Felder müssen ausgefüllt sein.';
  public button_disabled = true;
  public loading = false;

  constructor(private router: Router, private loginService: LoginService, private inputService: InputService) { }

  /**
   * If login is sucessful we navigate to the map, else the user sees error visuals
   */
  login(): void {
    if (!this.button_disabled) {
      this.loading = true;
      this.loginService.login(this.email, this.password).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigateByUrl('/map');
        },
        error: (err) => {
          this.loading = false;
          this.error = true;
          const errorRegex = /^Error occurred while trying to proxy/;
          if (errorRegex.test(err.error))
            this.message = 'Backend error.';
          else {
            this.message = 'Daten stimmen nicht überein.';
            this.button_disabled = true;
          }
        }
      });
    }
  }

  check(type: string, value: string, pos: number): void {
    this.error_status[pos] = this.inputService.check(type, value);
    this.checkReady();
  }

  checkReady(): void {
    console.log('hi');
    (this.error_status.some((e) => e === true)) ?
      this.error = true : this.error = false;
    if (this.error_status[0]) {
      this.message = 'Email nicht valide.';
      this.button_disabled = true;
    }
    else if (this.error_status[1]) {
      this.message = 'Passwortlänge muss zwischen 8 und 60 sein.';
      this.button_disabled = true;
    }
    else if ((this.email === '') || (this.password === '')) {
      this.message = 'Alle Felder müssen ausgefüllt sein.';
      this.button_disabled = true;
    }
    else {
      this.message = '&nbsp';
      this.button_disabled = false;
    }
  }
}