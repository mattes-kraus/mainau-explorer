import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { LocationsModel } from '../models/locations';

@Injectable({
    providedIn: 'root'
})
export class LocationService {

    constructor(private http: HttpClient) { }

    /**
     * This gets us all available locations from the database
     * @returns Array of Locations
     */
    public retrieveLocations(): Observable<LocationsModel[]> {
        return this.http.post<LocationsModel[]>('/api/locations', {}).pipe(shareReplay());
    }

    /**
     * This gets us the matching location to the name from the database
     * @param name 
     * @returns Matching location
     */
    public getLocationInfo(name: string): Observable<LocationsModel> {
        return this.http.post<LocationsModel>('/api/locationGetInfo', { name: name }).pipe(shareReplay());
    }
}
