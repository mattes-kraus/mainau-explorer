import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AboutUsModel, AboutUsError } from '../models/about-us';

@Injectable({
    providedIn: 'root'
})

export class AboutService {

    constructor(private http: HttpClient) { }

    public getMattesKrausInfo(): Observable<AboutUsModel> {
        return this.http.get<AboutUsModel>('/api/mattes-kraus');
    }

    public getBjarneKlarInfo(): Observable<AboutUsModel> {
        return this.http.get<AboutUsModel>('/api/bjarne-klar');
    }

    public getHelenMagelInfo(): Observable<AboutUsModel> {
        return this.http.get<AboutUsModel>('/api/helen-magel');
    }

    public getAnnalenaGerweckInfo(): Observable<AboutUsModel> {
        return this.http.get<AboutUsModel>('/api/annalena-gerweck');
    }

    public getArissaPowellTeraoInfo(): Observable<AboutUsModel> {
        return this.http.get<AboutUsModel>('/api/arissa-powell-terao');
    }
}

export { AboutUsModel, AboutUsError };