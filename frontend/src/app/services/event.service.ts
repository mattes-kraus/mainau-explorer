import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EventModel } from '../models/event';
import { LocationService } from './location.service';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  constructor(private http: HttpClient) { }

  /**
   * This gets us all available events from the database
   * @returns Array of events
   */
  public retrieveEvents(): Observable<EventModel[]> {
    return this.http.post<EventModel[]>('/api/events', {}).pipe(shareReplay());
  }

  /**
   * This gets us the matching event to the id from the database
   * @param id 
   * @returns Matching Event
   */
  public getEventInfo(id: number): Observable<EventModel> {
    return this.http.post<EventModel>('/api/eventGetInfo', { id: id }).pipe(shareReplay());
  }
}
