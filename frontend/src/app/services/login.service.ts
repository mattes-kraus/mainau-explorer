import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ResponseMessage } from '../models/response-message';
import { SessionToken } from '../models/session-token';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})

export class LoginService {
  public auth_checked = false;
  public logged_in = false;
  public sessionToken = {};

  constructor(private http: HttpClient) { }

  /**
   * If there is no error from backend we can set logged_in and auth_checked to true
   */
  public checkAuth(): Observable<ResponseMessage> {
    const authResult = this.http.get<ResponseMessage>('/api/verify').pipe(shareReplay());
    authResult.subscribe({
      next: () => {
        this.logged_in = true;
        this.auth_checked = true;
      },
      error: () => {
        this.logged_in = false;
        this.auth_checked = false;
      }
    });
    return authResult;
  }

  /**
   * Sending email and password to backend
   */
  public login(email: string, password: string): Observable<SessionToken> {
    const loginResult = this.http.post<SessionToken>('/api/login', { email, password }).pipe(shareReplay());
    loginResult.subscribe({
      next: (session) => {
        this.logged_in = true;
        this.sessionToken = session;
      }
    });
    return loginResult;
  }

  /**
   * Sending register data to backend
   */
  public register(user: User): Observable<ResponseMessage> {
    const registerResult = this.http.post<ResponseMessage>('/api/register', user).pipe(shareReplay());
    registerResult.subscribe();
    return registerResult;
  }

  /**
   * Sending session to backend
   */
  public logout(): Observable<ResponseMessage> {
    const logoutResult = this.http.post<ResponseMessage>('/api/logout', this.sessionToken).pipe(shareReplay());
    logoutResult.subscribe({
      next: () => {
        this.logged_in = false;
        this.auth_checked = false;
      },
    });
    return logoutResult;
  }
}