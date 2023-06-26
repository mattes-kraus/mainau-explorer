import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, lastValueFrom } from 'rxjs';
import { UserModel, UserError } from '../models/user';

@Injectable({
  providedIn: 'root'
})

export class ProfileService {
  public profile_info = UserError;

  constructor(private http: HttpClient) { }

  public getProfileInfo(): Observable<UserModel> {
    return this.http.post<UserModel>('/api/usersGetInfo', {});
  }

  public async addProfileInfo(): Promise<void> {
    try {
      const user = await lastValueFrom(this.getProfileInfo());
      this.profile_info = user;
    }
    catch (error) {
      console.log('Error retrieving profile info');
    }
  }

  /**
   * These are used to check if the user changed a value; if not edit can't be send
   */
  public compareName(first_name: string, last_name: string): boolean {
    return first_name === this.profile_info.first_name &&
      last_name === this.profile_info.last_name;
  }

  public compareAddress(street: string, house_number: string, postal_number: number, city: string): boolean {
    return street === this.profile_info.street &&
      house_number === this.profile_info.house_number &&
      postal_number === this.profile_info.postal_number &&
      city === this.profile_info.city;
  }

  // ------------------

  public updateFirstName(first_name: string): Observable<UserModel> {
    return this.http.post<UserModel>('/api/users/update', { 'key': 'first_name', 'data': first_name });
  }

  public updateLastName(last_name: string): Observable<UserModel> {
    return this.http.post<UserModel>('/api/users/update', { 'key': 'last_name', 'data': last_name });
  }

  public updateStreet(street: string): Observable<UserModel> {
    return this.http.post<UserModel>('/api/users/update', { 'key': 'street', 'data': street });
  }

  public updateHouseNumber(house_number: string): Observable<UserModel> {
    return this.http.post<UserModel>('/api/users/update', { 'key': 'house_number', 'data': house_number });
  }

  public updatePostalNumber(postal_number: number): Observable<UserModel> {
    return this.http.post<UserModel>('/api/users/update', { 'key': 'postal_number', 'data': postal_number });
  }

  public updateCity(city: string): Observable<UserModel> {
    return this.http.post<UserModel>('/api/users/update', { 'key': 'city', 'data': city });
  }

  public updatePassword(password: string): Observable<UserModel> {
    return this.http.post<UserModel>('/api/users/update', { 'key': 'password', 'data': password });
  }

  // ------------------

  public verifyPassword(password: string): Observable<UserModel> {
    return this.http.post<UserModel>('/api/verifyPassword', { 'password': password });
  }
}

export { UserModel, UserError };