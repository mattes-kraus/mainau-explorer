import { Component, Input, OnInit } from '@angular/core';
import * as Leaflet from 'leaflet';
import { LocationError } from 'src/app/models/location';

@Component({
  selector: 'app-location-map',
  templateUrl: './location-map.component.html',
  styleUrls: ['./location-map.component.css']
})

export class LocationMapComponent implements OnInit {
  public layers: Leaflet.Marker[] = [];
  public options: Leaflet.MapOptions = {
    layers: [new Leaflet.TileLayer(
      'http://konstrates.uni-konstanz.de:8080/tile/{z}/{x}/{y}.png', { minZoom: 14 }),
    ],
    zoom: 18,
    attributionControl: false,
    zoomControl: true,
    scrollWheelZoom: false
  };
  public isLoaded = false;

  @Input()
  location = LocationError;

  ngOnInit(): void {
    const marker = Leaflet.marker([this.location.coordinates_lat, this.location.coordinates_lng], { title: this.location.name });
    marker.bindPopup(this.location.name);
    this.layers.push(marker);
    this.options.center = new Leaflet.LatLng(this.location.coordinates_lat, this.location.coordinates_lng);
    // guarantees everything is loaded
    this.isLoaded = true;
  }
}
