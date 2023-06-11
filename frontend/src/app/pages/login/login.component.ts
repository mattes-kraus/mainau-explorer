import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/services/login.service';

@Component({
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  public email = '';
  public password = '';
  public error_status = [false, false];
  public error_message = '&nbsp';
  public session_id?= '';

  constructor(private router: Router, private loginService: LoginService) { }

  /**
   * If login is sucessful we navigate to the map, else the user sees error visuals
   */
  login(): void {
    this.loginService.login(this.email, this.password).subscribe({
      next: () => this.router.navigateByUrl('/map'),
      error: (err) => {
        const errorRegex = /^Error occurred while trying to proxy/;
        if (errorRegex.test(err.error))
          this.error_message = 'Backend error.';
        else {
          this.error_status = [true, true];
          this.error_message = 'Daten stimmen nicht überein.';
        }
      }
    });
  }

  /**
   * Necessary so fields don't stay red, when user retries entry
   */
  removeError(): void {
    this.error_status = [false, false];
    this.error_message = '&nbsp';
  }
}