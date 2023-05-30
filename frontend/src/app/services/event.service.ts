import { Injectable } from '@angular/core';
import {  Observable, shareReplay, of } from 'rxjs';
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

}