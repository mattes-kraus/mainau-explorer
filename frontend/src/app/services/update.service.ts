import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})

export class UpdateService {

    constructor(private http: HttpClient) { }

    public updateFirstName(firstName:string): Observable<JSON> {
        return this.http.post<JSON>('/api/users/update', {'key':'first_name', 'data':firstName});
    }

    public updateLastName(lastName:string): Observable<JSON> {
        return this.http.post<JSON>('/api/users/update', {'key':'last_name', 'data':lastName});
    }

    public updateStreet(street:string): Observable<JSON> {
        return this.http.post<JSON>('/api/users/update', {'key':'street', 'data':street});
    }

    public updateHouseNr(houseNr:string): Observable<JSON> {
        return this.http.post<JSON>('/api/users/update', {'key':'house_number', 'data':houseNr});
    }

    public updatePostalNr(postalNr:number): Observable<JSON> {
        return this.http.post<JSON>('/api/users/update', {'key':'postal_number', 'data':postalNr});
    }

    public updateCity(city:string): Observable<JSON> {
        return this.http.post<JSON>('/api/users/update', {'key':'city', 'data':city});
    }

    public updatePassword(password:string): Observable<JSON> {
        return this.http.post<JSON>('/api/users/update', {'key':'password', 'data':password});
    }

    // ------------------

    public verifyPassword(password:string): Observable<JSON> {
        return this.http.post<JSON>('/api/verifyPassword', {'password':password});

    }


}