import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EventModel, EventError } from '../models/event';
import { LocationModel, LocationError } from '../models/location';

@Injectable({
  providedIn: 'root'
})

export class DetailsService {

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

  public filterTitle(title: string): string {
    if (title === undefined) return '';
    const regex = /\((.*?)\)/g;
    return title.replace(regex, '');
  }

  public formatDate(date: string): string {
    const originalDate = new Date(date);
    const formattedDate = originalDate.toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' });
    return formattedDate;
  }

  public formatDateRange(start: string, end: string): string {
    const start_parts = this.formatDate(start).split(' ');
    const end_parts = this.formatDate(end).split(' ');
    if (start_parts[2] !== end_parts[2])
      return start_parts.join(' ') + ' - ' + end_parts.join(' ');
    if (start_parts[1] !== end_parts[1])
      return start_parts.slice(0, 2).join(' ') + ' - ' + end_parts.join(' ');
    if (start_parts[0] !== end_parts[0])
      return start_parts.slice(0, 1) + ' - ' + end_parts.join(' ');
    return end_parts.join(' ');
  }

  /**
 * This gets us all available locations from the database
 * @returns Array of Locations
 */
  public retrieveLocations(): Observable<LocationModel[]> {
    return this.http.post<LocationModel[]>('/api/locations', {}).pipe(shareReplay());
  }

  /**
   * This gets us the matching location to the name from the database
   * @param name 
   * @returns Matching location
   */
  public getLocationInfo(name: string): Observable<LocationModel> {
    return this.http.post<LocationModel>('/api/locationGetInfo', { name: name }).pipe(shareReplay());
  }
}

export { EventModel, EventError, LocationModel, LocationError };