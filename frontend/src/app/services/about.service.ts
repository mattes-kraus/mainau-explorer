import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AboutUs, AboutUsError } from '../models/about-us';

@Injectable({
    providedIn: 'root'
})

export class AboutService {

    constructor(private http: HttpClient) { }

    public getMattesKrausInfo(): Observable<AboutUs> {
        return this.http.get<AboutUs>('/api/mattes-kraus');
    }

    public getBjarneKlarInfo(): Observable<AboutUs> {
        return this.http.get<AboutUs>('/api/bjarne-klar');
    }

    public getHelenMagelInfo(): Observable<AboutUs> {
        return this.http.get<AboutUs>('/api/helen-magel');
    }

    public getAnnalenaGerweckInfo(): Observable<AboutUs> {
        return this.http.get<AboutUs>('/api/annalena-gerweck');
    }

    public getArissaPowellTeraoInfo(): Observable<AboutUs> {
        return this.http.get<AboutUs>('/api/arissa-powell-terao');
    }
}

export { AboutUs, AboutUsError };