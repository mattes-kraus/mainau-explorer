import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EventModel } from 'src/app/models/event';
import * as Leaflet from 'leaflet';
import { LocationsModel } from 'src/app/models/locations';
import { LocationService } from 'src/app/services/location.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { EventService } from 'src/app/services/event.service';

@Component({
  templateUrl: './event-details.component.html',
  styleUrls: ['./event-details.component.css']
})
export class EventDetailsComponent implements OnInit {
  event: EventModel;
  location: LocationsModel;
  layers: Leaflet.Marker[] = [];
  options: Leaflet.MapOptions = {
    layers: [new Leaflet.TileLayer('http://konstrates.uni-konstanz.de:8080/tile/{z}/{x}/{y}.png'),],
    zoom: 18,
    attributionControl: false,
    zoomControl: false,
    scrollWheelZoom: false
  };
  isCenterSet = false;

  constructor(private route: ActivatedRoute, private eventService: EventService, private locationService: LocationService, private sanitizer: DomSanitizer) {
    const errorJson = '{ "title": "error", "description_html":"<p> Something went wrong, couldn\'t find Detail Page" }';
    this.event = JSON.parse(errorJson);
    this.location = JSON.parse(errorJson);
  }


  safeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });

    this.eventService.getEventInfo(this.event.id).subscribe({
      // next: Der Wert kam erfolgreich an!
      next: (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
        this.locationService.getLocationInfo(this.event.location).subscribe({
          // next: Der Wert kam erfolgreich an!
          next: (serverInfo) => {
            this.location = JSON.parse(JSON.stringify(serverInfo));
            const marker = Leaflet.marker([this.location.coordinates_lat, this.location.coordinates_lng], { title: this.location.name });
            marker.bindPopup(this.location.name);
            this.layers.push(marker);
            this.options.center = new Leaflet.LatLng(this.location.coordinates_lat, this.location.coordinates_lng);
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

  goToPayment(event: EventModel): void {
    this.router.navigate(['events/event-payment', event]);
  }
}
