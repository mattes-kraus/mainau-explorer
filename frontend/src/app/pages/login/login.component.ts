import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LoginInputComponent } from 'src/app/components/input_components/login-input/login-input.component';
import { InputService } from 'src/app/services/input.service';
import { LoginService } from 'src/app/services/login.service';

@Component({
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})

export class LoginComponent {
  @ViewChild('loginInput', { static: false }) loginInput!: LoginInputComponent;
  public any_error = false;
  public loading = false;
  public message = 'Alle Felder müssen ausgefüllt sein.';

  constructor(private router: Router, private loginService: LoginService, private inputService: InputService) { }

  /**
   * If login is sucessful we navigate to the map, else the user sees error visuals
   */
  public login(): void {
    if (this.message === '&nbsp') {
      const email = this.loginInput.email;
      const password = this.loginInput.password;
      this.loading = true;
      this.loginService.login(email, password).subscribe({
        next: () => {
          this.inputService.last_email = '';
          this.inputService.last_password = '';
          this.loading = false;
          this.router.navigateByUrl('/map');
        },
        error: (err) => {
          this.inputService.last_email = email;
          this.inputService.last_password = password;
          this.loading = false;
          this.any_error = true;
          const errorRegex = /^Error occurred while trying to proxy/;
          if (errorRegex.test(err.error))
            this.message = 'Backend error.';
          else {
            this.inputService.wrong_email = email;
            this.inputService.wrong_password = password;
            this.loginInput.checkEmail();
          }
        }
      });
    }
  }
}