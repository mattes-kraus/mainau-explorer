import { Component, OnInit, ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { LocationError, LocationModel } from 'src/app/models/location';
import { EventError, EventModel } from 'src/app/models/event';
import { LocationService } from 'src/app/services/location.service';
import { EventService } from 'src/app/services/event.service';
import { NgxStarsComponent } from 'ngx-stars';
// import * as Leaflet from 'leaflet';

@Component({
  templateUrl: './event-details.component.html',
  styleUrls: ['./event-details.component.css']
})
export class EventDetailsComponent implements OnInit, AfterViewInit {
  
  @ViewChild('#starComp') starComponent!: NgxStarsComponent;
  event: EventModel;
  location: LocationModel;
  isLoaded = false;
  rating = 0;

  constructor(private route: ActivatedRoute, private eventService: EventService, private locationService: LocationService, 
    private sanitizer: DomSanitizer, private router: Router, private elementRef: ElementRef) {
    this.event = EventError;
    this.location = LocationError;
  }

  /**
   * This is used to have the locations html appear on the page without problems
   * @param html 
   * @returns SafeHtml
   */
  safeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  
  
  /**
   * Here we use the parameter we recieve (id) to access the whole event object
   * Then we use the location name it has to get the location
   * Then we add a marker for that location to the small map
   */
  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.eventService.getEventInfo(this.event.id).subscribe({
      next: (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
        this.locationService.getLocationInfo(this.event.location).subscribe({
          next: (serverInfo) => {
            this.location = JSON.parse(JSON.stringify(serverInfo));
            // // guarantees everything is loaded
            this.isLoaded = true;
          },
          error: (err) => {
            console.error(err);
          }
        });
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  ngAfterViewInit(): void {
    this.starComponent.setRating(3);
  }

  public filterTitle(title: string): string {
    if (title === undefined) return 'lädt...';
    const regex = /\((.*?)\)/g;
    return title.replace(regex, '');
  }
}