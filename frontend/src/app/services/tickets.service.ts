import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TicketModel } from '../models/ticket';

@Injectable({
    providedIn: 'root'
})

export class TicketService {

    constructor(private http: HttpClient) { }

    public getUserTickets(): Observable<TicketModel> {
        return this.http.post<TicketModel>('/api/tickets', {});
    }
}

export { TicketModel };