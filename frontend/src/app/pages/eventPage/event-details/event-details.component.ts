import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventModel } from 'src/app/models/event';
import * as Leaflet from 'leaflet';
import { LocationsModel } from 'src/app/models/locations';
import { LocationService } from 'src/app/services/location.service';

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

  constructor(private route: ActivatedRoute, private locationService: LocationService) {
    const errorJson = '{ "title": "error", "description_html":"<p> Something went wrong, couldn\'t find Detail Page" }';
    this.event = JSON.parse(errorJson);
    this.location = JSON.parse(errorJson);
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });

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
  }
}
