import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  public authChecked = false;
  public loggedIn = false;
  public email = '';
  public session_id = '';

  constructor(private http: HttpClient) { }

  public isLoggedIn(): boolean {
    return this.loggedIn;
  }

  // .pipe(shareReplay()) verhindert dass mehrere subscribe Aufrufe mehrere Request auslöst.
  public checkAuth(): Observable<JSON> {
    const authResult = this.http.get<JSON>('/api/verify', /*{
      email: this.email,
      session_id: this.session_id
    }*/).pipe(shareReplay());
    authResult.subscribe({
      next: () => {
        this.loggedIn = true;
        this.authChecked = true;
      },
      error: (err) => {
        this.loggedIn = false;
        this.authChecked = false;
        console.error(err);
      }
    });
    return authResult;
  }

  public login(email: string, password: string): Observable<JSON> {
    const loginResult = this.http.post<JSON>('/api/login', {
      email: email,
      password: password
    }).pipe(shareReplay());
    loginResult.subscribe({
      next: (session) => {
        this.loggedIn = true;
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
    password: string, password_again: string): Observable<JSON> {
    
      const registerResult = this.http.post<JSON>('/api/register', {
        email: email,
        password: password,
        f_name: first_name,
        l_name: last_name,
        street: street,
        house_number: house_number,
        city: city,
        postal_number: postal_number
      }).pipe(shareReplay());

      registerResult.subscribe({
        next: (session) => {
          this.loggedIn = false;
        },
        error: (err) => {
          console.log(err);
        }
      });
      return registerResult;
  }


  // probably works?
  public logout(): Observable<JSON> {
    
    const logoutResult = this.http.post<JSON>('/api/logout', {
      session_id: this.session_id,
      email: this.email
    }).pipe(shareReplay());

    logoutResult.subscribe({
      next: () => {
        this.loggedIn = false;
        this.authChecked = false;
      },
      error: (err) => {
        console.log(err);
      }
    });

    return logoutResult;
  }
}