import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';

type ResponseMessage = {
  code: number,
  message: string
}

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  public loggedIn = false;
  public authChecked = false;

  constructor(private http: HttpClient) { }
  
  public isLoggedIn(): boolean {
    return this.loggedIn;
  }

  public login(email: string, password: string): boolean{
    this.loggedIn = false;
    return false;
  }

  public register(first_name: string, last_name: string, street: string,
    house_number: string, postal_number: string, city: string, email: string,
    password: string, password_again: string) : boolean {
      this.loggedIn = false;
      return false;
    }
}

//   public checkAuth(): Observable<boolean> {
//     const authObservable: Observable<boolean> = this.http.get<boolean>('/api/auth').pipe(shareReplay());
//     authObservable.subscribe({
//       next: (val) => {
//         this.loggedIn = val;
//         this.authChecked = true;
//       },
//       error: (err) => {
//         this.loggedIn = false;
//         console.error(err);
//       }
//     });
//     return authObservable;
//   }

//   public login(email: string, password: string): Observable<ResponseMessage> {
//     const loginObservable = this.http.post<ResponseMessage>('/api/login', {
//       email: email,
//       password: password
//     }).pipe(shareReplay());
//     loginObservable.subscribe({
//       next: () => {
//         this.loggedIn = true;
//       },
//       error: () => {
//         this.loggedIn = false;
//       }
//     });
//     return loginObservable;
//   }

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