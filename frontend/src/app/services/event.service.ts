import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EventModel } from '../models/event';

@Injectable({
  providedIn: 'root'
})

export class EventService {

  constructor(private http: HttpClient) { }

  public retrieveEvents(): Observable<EventModel[]> {
    return this.http.post<EventModel[]>('/api/events', {}).pipe(shareReplay());
  }

  public getEventInfo(id: number): Observable<EventModel> {
    return this.http.post<EventModel>('/api/eventGetInfo', { id: id }).pipe(shareReplay());
  }

}