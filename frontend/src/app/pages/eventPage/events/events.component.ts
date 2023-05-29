import { Component ,OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EventService } from 'src/app/services/event.service';

@Component({
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css']
})
export class EventsComponent implements OnInit{

  public events: any;
  public today: Date;

  constructor(private router: Router, private eventService: EventService) { 
    this.today= new Date();
  }

  ngOnInit():void {
    console.log('EventPage initialized');

    this.eventService.retrieveEvents().subscribe({
      // next: Der Wert kam erfolgreich an!
      next: (serverInfo) => {
        this.events = serverInfo;
      },
      error: (err) => {
        console.error(err);

      }
    });
  }

  public filterTitle(title: string):string {
    const regex = /\((.*?)\)/g;
    return title.replace(regex, '');
  }

  public changeEndDate(date:string,start:string):string{
    if(date===start){
      return start;
    }
    else{
      return start + ' - ' + date;
    }
  }

  public upToDate(date:string):boolean{
    const temp = new Date(date);
    return this.today <= temp;
  }

  public goToDetail(event: any):void {
    this.router.navigate(['/event-details', event]);
  }

  /**
   *   public changeDates(date: string):string {
   *   const regexFalseDate = /^\d{4}-\d{2}-\d{2}$/;
   *
   *   const match = date.match(regexFalseDate);
   *   
   *   return date.replace(regexFalseDate, '${match[3]}.${match[2]}.${match[1]}');
   * }
   */

}

