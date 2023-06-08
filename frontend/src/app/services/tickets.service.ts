import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type Tickets = {
    picture: string,
    amount: number,
    event_id: number,
    title: string,
    start_date: Date,
    end_date: Date
}

export type Events = {
    id: number,
    title: string,
    start_date: Date,
    end_date: Date,
    picture: string,
    price: number,
    description: string,
    description_html: string
}

@Injectable({
    providedIn: 'root'
})

export class TicketService {

    constructor(private http: HttpClient) { }

    public getUserTickets(): Observable<JSON> {
        return this.http.post<JSON>('/api/tickets', {});
    }


}