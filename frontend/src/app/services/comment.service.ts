import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommentModel } from '../models/comment';
import { Observable, of, shareReplay } from 'rxjs';
import { EventModel } from '../models/event';

@Injectable({
  providedIn: 'root'
})
export class CommentService {

  constructor(private http: HttpClient) { }

  public retrieveComments(): Observable<CommentModel[]> {
    return this.http.post<CommentModel[]>('/api/getAllComments', {}).pipe(shareReplay());
  }

  public getEventInfo(id: number): Observable<EventModel> {
    return this.http.post<EventModel>('/api/eventGetInfo', { id: id }).pipe(shareReplay());
  }
}
