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
  public session_id?= '';
  public errorMessage?= '';

  constructor(private router: Router, private loginService: LoginService) { }


  // works with changed backend
  // TODO: what caused error?
  login(): void {
    this.loginService.login(this.email, this.password).subscribe({
      next: () => {
        this.errorMessage = undefined;
        this.router.navigateByUrl('/map');
      },
      error: (err) => {
        this.error_status = [true, true];
        this.errorMessage = err.error.message;
        console.error(err);
      }
    });
  }
}