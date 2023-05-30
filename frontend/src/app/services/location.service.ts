import { Injectable } from '@angular/core';
import { Observable, shareReplay, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { LocationsModel } from '../models/locations';

@Injectable({
    providedIn: 'root'
})

export class LocationService {

    constructor(private http: HttpClient) { }

    public retrieveLocations(): Observable<LocationsModel[]> {
        return this.http.post<LocationsModel[]>('/api/locations', {}).pipe(shareReplay());
    }

    public getLocationInfo(name: string): Observable<LocationsModel> {
        return this.http.post<LocationsModel>('/api/locationGetInfo', { name: name }).pipe(shareReplay());
    }
}