import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  public authChecked = false;
  public email = '';
  public session_id = '';

  constructor(private http: HttpClient) { }

  // .pipe(shareReplay()) verhindert dass mehrere subscribe Aufrufe mehrere Request auslöst.
  public checkAuth(): Observable<JSON> {
    const authResult = this.http.post<JSON>('/api/verify', {
      email: this.email,
      session_id: this.session_id
    }).pipe(shareReplay());
    authResult.subscribe({
      next: () => {
        this.authChecked = true;
      },
      error: (err) => {
        this.authChecked = false;
        console.error(err);
      }
    });
    return authResult;
  }

  public login(email: string, password: string): Observable<JSON> {
    const loginResult = this.http.post<JSON>('/api/login', {
      email: email,
      pw: password
    }).pipe(shareReplay());
    loginResult.subscribe({
      next: (session) => {
        this.session_id = Object.values(session)[0];
        this.email = Object.values(session)[1];
      },
      error: (err) => {
        console.log(err);
      }
    });
    return loginResult;
  }


  public register(first_name: string, last_name: string, street: string,
    house_number: string, postal_number: string, city: string, email: string,
    password: string, password_again: string): boolean {
    return false;
  }


  // No real functionality yet
  public logout(): boolean {
    this.authChecked = true;
    return true;
  }
}

//   public logout(): Observable<ResponseMessage> {
//     const logoutObservable: Observable<ResponseMessage> = this.http.delete<ResponseMessage>('/api/logout').pipe(shareReplay());
//     logoutObservable.subscribe({
//       next: () => {
//         this.loggedIn = false;
//       },
//       error: (err) => {
//         this.checkAuth();
//         console.error(err);
//       }
//     });
//     return logoutObservable;
//   }
// }