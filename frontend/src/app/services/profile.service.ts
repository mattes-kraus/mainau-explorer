import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type ProfileInfo = {
    email: string,
    password: string,
    first_name: string,
    last_name: string,
    street: string,
    house_number: string,
    city: string,
    postal_number: number
}

@Injectable({
    providedIn: 'root'
})

export class ProfileService {

    constructor(private http: HttpClient) { }

    public getProfileInfo(): Observable<JSON> {
        return this.http.post<JSON>('/api/usersGetInfo', {});
    }


}