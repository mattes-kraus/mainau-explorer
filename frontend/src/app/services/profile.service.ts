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
/*
    // Email des eingeloggten Users holen ('/api/profile/user' noch nicht vollständig)
    public getEmail(): Observable<ProfileInfo> {
        return this.http.get<ProfileInfo>('/api/profile/user');
    }
*/

    // Info des users anhand des emails holen (outdated)
    public getProfileInfo(email:string, session_id:string): Observable<JSON> {
        return this.http.post<JSON>('/api/usersGetInfo', {'email':email, 'session_id':session_id});
    }



/*
    public getProfileInfo(email:string, sessionId:string): Observable<void> { //| Observable<ProfileInfo> {
        const data = { 'email':email, 'session_id':sessionId };
        const response = await this.http.post('/api/usersGetInfo', data);
        (console.log(response));
        return ;
       
    }
*/

}