import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})

export class ProfileService {

  constructor(private http: HttpClient) { }

  public getProfileInfo(): Observable<User> {
    return this.http.post<User>('/api/usersGetInfo', {});
  }

  // ------------------

  public updateFirstName(first_name: string): Observable<User> {
    return this.http.post<User>('/api/users/update', { 'key': 'first_name', 'data': first_name });
  }

  public updateLastName(last_name: string): Observable<User> {
    return this.http.post<User>('/api/users/update', { 'key': 'last_name', 'data': last_name });
  }

  public updateStreet(street: string): Observable<User> {
    return this.http.post<User>('/api/users/update', { 'key': 'street', 'data': street });
  }

  public updateHouseNumber(house_number: string): Observable<User> {
    return this.http.post<User>('/api/users/update', { 'key': 'house_number', 'data': house_number });
  }

  public updatePostalNumber(postal_number: string): Observable<User> {
    return this.http.post<User>('/api/users/update', { 'key': 'postal_number', 'data': postal_number });
  }

  public updateCity(city: string): Observable<User> {
    return this.http.post<User>('/api/users/update', { 'key': 'city', 'data': city });
  }

  public updatePassword(password: string): Observable<User> {
    return this.http.post<User>('/api/users/update', { 'key': 'password', 'data': password });
  }

  // ------------------

  public verifyPassword(password: string): Observable<User> {
    return this.http.post<User>('/api/verifyPassword', { 'password': password });
  }
}