import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ResponseMessageModel } from '../models/response-message';
import { SessionTokenModel } from '../models/session-token';
import { UserModel, UserError } from '../models/user';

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
  public checkAuth(): Observable<ResponseMessageModel> {
    const auth_result = this.http.get<ResponseMessageModel>('/api/verify').pipe(shareReplay());
    auth_result.subscribe({
      next: () => {
        this.logged_in = true;
        this.auth_checked = true;
      },
      error: () => {
        this.logged_in = false;
        this.auth_checked = false;
      }
    });
    return auth_result;
  }

  /**
   * Sending email and password to backend
   */
  public login(email: string, password: string): Observable<SessionTokenModel> {
    const login_result = this.http.post<SessionTokenModel>('/api/login', { email, password }).pipe(shareReplay());
    login_result.subscribe({
      next: (session) => {
        this.logged_in = true;
        this.sessionToken = session;
      }
    });
    return login_result;
  }

  /**
   * Sending register data to backend
   */
  public register(user: UserModel): Observable<ResponseMessageModel> {
    const register_result = this.http.post<ResponseMessageModel>('/api/register', user).pipe(shareReplay());
    register_result.subscribe();
    return register_result;
  }

  /**
   * Sending session to backend
   */
  public logout(): Observable<ResponseMessageModel> {
    const logout_result = this.http.post<ResponseMessageModel>('/api/logout', this.sessionToken).pipe(shareReplay());
    logout_result.subscribe({
      next: () => {
        this.logged_in = false;
        this.auth_checked = false;
      },
    });
    return logout_result;
  }
}

export { UserModel, UserError };