import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AboutUsInfo } from '../models/about-us-info';

@Injectable({
    providedIn: 'root'
})

export class AboutService {

    constructor(private http: HttpClient) { }

    public getMattesKrausInfo(): Observable<AboutUsInfo> {
        return this.http.get<AboutUsInfo>('/api/mattes-kraus');
    }

    public getBjarneKlarInfo(): Observable<AboutUsInfo> {
        return this.http.get<AboutUsInfo>('/api/bjarne-klar');
    }

    public getHelenMagelInfo(): Observable<AboutUsInfo> {
        return this.http.get<AboutUsInfo>('/api/helen-magel');
    }

    public getAnnalenaGerweckInfo(): Observable<AboutUsInfo> {
        return this.http.get<AboutUsInfo>('/api/annalena-gerweck');
    }

    public getArissaPowellTeraoInfo(): Observable<AboutUsInfo> {
        return this.http.get<AboutUsInfo>('/api/arissa-powell-terao');
    }
}

export { AboutUsInfo };