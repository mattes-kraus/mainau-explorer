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
  public errorMessage?= '';

  constructor(private router: Router, private loginService: LoginService) { }

  login():  void {
   const log = this.loginService.login(this.email, this.password);
    if (log === false) {
      document.querySelector('[label="Email"]')?.classList.add('error');
      if((document.querySelector('[label="Email"]')) !== null)
      document.querySelector('[label="Email"]')?.querySelector('input')?.classList.add('error');
      document.querySelector('[label="Passwort"]')?.classList.add('error');
      if((document.querySelector('[label="Passwort"]')) !== null)
      document.querySelector('[label="Passwort"]')?.querySelector('input')?.classList.add('error');
    }
      this.router.navigateByUrl('/map');
    }
  }



  // login(): void {
  //   this.loginService.login(this.email, this.password).subscribe({
  //     next: () => {
  //       this.errorMessage = undefined;
  //       this.router.navigateByUrl('/map');
  //     },
  //     error: (err) => {
  //       this.errorMessage = err.error.message;
  //       console.error(err);
  //     }
  //   });
  // }
// }