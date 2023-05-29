import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
  })

  export class EventService {
    
    
    
    //Welche variablen wir brauchen könnten

    constructor(private http: HttpClient) { }

    public retrieveEvents(): Observable<JSON> {
        const eventResult = this.http.post<JSON>('/api/events', {}).pipe(shareReplay());
      
          eventResult.subscribe({
            next: () => {
            //   eventResult.forEach((event) => {
            //     // Accessing each user
            //     console.log(event);
            //   });
            },
            error: (err) => {
              console.log(err);
            }
          });
      
          return eventResult;
    }

  }