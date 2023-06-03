import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})

export class LoginService {
  public auth_checked = false;
  public logged_in = false;
  public email = '';
  public session_id = '';

  constructor(private http: HttpClient) { }

  /**
   * If there is no error from backend we can set logged_in and auth_checked to true
   * @returns Validation status (+ error)
   */
  public checkAuth(): Observable<JSON> {
    const authResult = this.http.get<JSON>('/api/verify').pipe(shareReplay());
    authResult.subscribe({
      next: () => {
        this.logged_in = true;
        this.auth_checked = true;
      },
      error: (err) => {
        this.logged_in = false;
        this.auth_checked = false;
        console.error(err);
      }
    });
    return authResult;
  }

  /**
   * Sending email and password to backend
   * @param email 
   * @param password 
   * @returns JSON with session_id, email, start_date
   */
  public login(email: string, password: string): Observable<JSON> {
    const loginResult = this.http.post<JSON>('/api/login', {
      email: email,
      password: password
    }).pipe(shareReplay());
    loginResult.subscribe({
      next: (session) => {
        this.logged_in = true;
        this.session_id = Object.values(session)[0];
        this.email = Object.values(session)[1];
      },
      error: (err) => {
        console.log(err);
      }
    });
    return loginResult;
  }

  /**
   * Sending register data to backend
   * @param first_name 
   * @param last_name 
   * @param street 
   * @param house_number 
   * @param postal_number 
   * @param city 
   * @param email 
   * @param password 
   * @returns Validation status (+ error)
   */
  public register(first_name: string, last_name: string, street: string,
    house_number: string, postal_number: number, city: string, email: string,
    password: string): Observable<JSON> {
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
      error: (err) => {
        console.log(err);
      }
    });
    return registerResult;
  }

  /**
   * Sending session to backend
   * @returns Validation status (+ error)
   */
  public logout(): Observable<JSON> {
    const logoutResult = this.http.post<JSON>('/api/logout', {
      session_id: this.session_id,
      email: this.email
    }).pipe(shareReplay());
    logoutResult.subscribe({
      next: () => {
        this.logged_in = false;
        this.auth_checked = false;
      },
      error: (err) => {
        console.log(err);
      }
    });
    return logoutResult;
  }
}