import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LocationsModel } from 'src/app/models/locations';
import * as Leaflet from 'leaflet';

@Component({
  templateUrl: './location-details.component.html',
  styleUrls: ['./location-details.component.css']
})
export class LocationDetailsComponent implements OnInit {
  location: LocationsModel;
  layers: Leaflet.Marker[] = [];
  options: Leaflet.MapOptions = {
    layers: [new Leaflet.TileLayer('http://konstrates.uni-konstanz.de:8080/tile/{z}/{x}/{y}.png'),],
    zoom: 18,
    attributionControl: false,
    zoomControl: false,
    scrollWheelZoom: false
  };

  constructor(private route: ActivatedRoute) {
    const errorJson = '{ "title": "error", "description_html":"<p> Something went wrong, couldn\'t find Detail Page" }';
    this.location = JSON.parse(errorJson);
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.location = JSON.parse(JSON.stringify(params));
    });
    const marker = Leaflet.marker([this.location.coordinates_lat, this.location.coordinates_lng], { title: this.location.name });
    marker.bindPopup(this.location.name);
    this.layers.push(marker);
    this.options.center = new Leaflet.LatLng(this.location.coordinates_lat, this.location.coordinates_lng);
  }

}
