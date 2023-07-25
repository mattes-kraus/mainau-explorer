import { Injectable } from '@angular/core';
import { Observable, of, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EventModel, EventError } from '../models/event';
import { LocationModel, LocationError } from '../models/location';
import { RatingModel } from '../models/rating';
import { CommentModel } from '../models/comment';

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

  public getRating(is_event: boolean, event_location_id: number, want_comment: boolean): Observable<RatingModel[]> {
    return this.http.post<RatingModel[]>('/api/getForumData', { is_event: is_event, event_location_id: event_location_id, want_comment: want_comment }).pipe(shareReplay());
  }

  public insertRating(is_event: boolean, event_location_id: number, want_comment: boolean, stars: number, anonym: boolean): Observable<Boolean> {
    if (stars !== undefined) {
      return this.http.post<Boolean>('/api/insertForumData', {
        is_event: is_event,
        event_location_id: event_location_id,
        want_comment: want_comment,
        stars: stars,
        anonym: anonym
      }).pipe(shareReplay());
    } else return of(false);
  }

  /**
 * Sets amount and mean of ratings
 */
  public calcRatingsInfo(ratings: RatingModel[]): { total: number, mean: number } {
    let sum = 0;
    ratings.forEach(rating => sum += rating.stars);
    return { total: ratings.length, mean: sum / ratings.length };
  }

  public filterTitle(title: string): string {
    if (title === undefined) return '';
    const regex = /\((.*?)\)/g;
    return title.replace(regex, '');
  }

  public formatPrice(price: number): string {
    if (/^(\d+)?\.[0-9]{2}$/.test(price.toString()))
      return price + '€';
    if (/^(\d+)?\.[0-9]$/.test(price.toString()))
      return price + '0€';
    return price + '.00€';
  }

  public formatDate(date: Date): string {
    return (date === null) ? '' :
      date.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  public formatDateRange(start: Date, end: Date): string {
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
  public getLocationInfo(name: string, id: number): Observable<LocationModel> {
    return this.http.post<LocationModel>('/api/locationGetInfo', { name: name, id: id }).pipe(shareReplay());
  }

  public postComment(email: string, comment: string, is_event: boolean, event_location_id: number, anonym: boolean, in_reply_to: number | null, want_comment: boolean): Observable<CommentModel> {
    return this.http.post<CommentModel>('/api/insertForumData', { email: email, comment: comment, is_event: is_event, event_location_id: event_location_id, anonym: anonym, in_reply_to: in_reply_to, want_comment: want_comment });
  }

  public getComment(is_event: boolean, event_location_id: number, want_comment: boolean): Observable<CommentModel[]> {
    return this.http.post<CommentModel[]>('/api/getForumData', { is_event: is_event, event_location_id: event_location_id, want_comment: want_comment }).pipe(shareReplay());
  }

}

export { EventModel, EventError, LocationModel, LocationError };