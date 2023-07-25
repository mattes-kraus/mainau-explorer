import { Component, Input, OnInit, NgZone } from '@angular/core';
import * as Leaflet from 'leaflet';
import { Router } from '@angular/router';
import { LocationError, LocationModel } from 'src/app/models/location';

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
  public is_loaded = false;

  @Input()
  location = LocationError;

  constructor(private router: Router, private ngZone: NgZone) { }

  ngOnInit(): void {
    const marker = Leaflet.marker([this.location.coordinates_lat, this.location.coordinates_lng], { title: this.location.name });
    marker.bindPopup(this.location.name);
    marker.on('click', () => this.ngZone.run(() => this.goToDetail(this.location)));
    this.layers.push(marker);
    this.options.center = new Leaflet.LatLng(this.location.coordinates_lat, this.location.coordinates_lng);
    // guarantees everything is loaded
    this.is_loaded = true;
  }

  /**
 * Navigating to the details page of the wanted location
 * Current location is set, URL is modified
 * @param location
 */
  public goToDetail(location: LocationModel): void {
    this.router.navigate(['map', location.name.replace(/ /g, '_').replace(/&quot;/g, '\'')]);
  }
}
