import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { LocationsModel } from 'src/app/models/locations';
import { EventModel } from 'src/app/models/event';
import { LocationService } from 'src/app/services/location.service';
import { EventService } from 'src/app/services/event.service';
import * as Leaflet from 'leaflet';

@Component({
  templateUrl: './event-details.component.html',
  styleUrls: ['./event-details.component.css']
})
export class EventDetailsComponent implements OnInit {
  event: EventModel;
  location: LocationsModel;
  layers: Leaflet.Marker[] = [];
  options: Leaflet.MapOptions = {
    layers: [new Leaflet.TileLayer(
      'http://konstrates.uni-konstanz.de:8080/tile/{z}/{x}/{y}.png', {minZoom: 14}),
  ],
    zoom: 18,
    attributionControl: false,
    zoomControl: true,
    scrollWheelZoom: false
  };
  isCenterSet = false;

  constructor(private route: ActivatedRoute, private eventService: EventService, private locationService: LocationService, private sanitizer: DomSanitizer, private router: Router) {
    const errorJson = '{ "title": "error", "description_html":"<p> Something went wrong, couldn\'t find Detail Page" }';
    this.event = JSON.parse(errorJson);
    this.location = JSON.parse(errorJson);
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
            const marker = Leaflet.marker([this.location.coordinates_lat, this.location.coordinates_lng], { title: this.location.name });
            marker.bindPopup(this.location.name);
            this.layers.push(marker);
            this.options.center = new Leaflet.LatLng(this.location.coordinates_lat, this.location.coordinates_lng);
            // guarantees everything is loaded
            this.isCenterSet = true;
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

  public filterTitle(title: string): string {
    if(title === undefined) return 'loading...';
    const regex = /\((.*?)\)/g;
    return title.replace(regex, '');
  }

  /**
   * WIP
   * @param event 
   */
  public goToPayment(event: EventModel): void {
    this.router.navigate(['events', event.id]);
  }
}
