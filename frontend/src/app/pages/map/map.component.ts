import { Component, OnInit, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { LocationModel } from 'src/app/models/location';
/**
 * Typescript erlaub es uns, auch einen ganzen Namespace zu importieren statt einzelne Komponenten.
 * Die "Komponenten" (Klassen, Methoden, ...) des Namespace können dann via "Leaflet.Komponente"
 * aufgerufen werden, z.B. "Leaflet.LeafletMouseEvent" (siehe unten)
 */
import * as Leaflet from 'leaflet';
import { DetailsService } from 'src/app/services/details.service';

@Component({
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css']
})

export class MapComponent implements OnInit {
  public layers: Leaflet.Marker[] = [];
  public options: Leaflet.MapOptions = {
    layers: [new Leaflet.TileLayer('http://konstrates.uni-konstanz.de:8080/tile/{z}/{x}/{y}.png')],
    minZoom: 14,
    zoom: 16,
    center: new Leaflet.LatLng(47.70475111537479, 9.195249855100897),
    attributionControl: false
  };
  public finished_loading = false;

  constructor(private router: Router, private detailsService: DetailsService, private ngZone: NgZone) { }

  /**
   * When page is first loaded we get all locations from backend
   * For each location we then create a marker on the map, which is placed according to their coordinates
   * The marker is made clickable; we navigate to the associated locations details page
   */
  public ngOnInit(): void {
    this.detailsService.retrieveLocations().subscribe({
      next: (serverInfo) => {
        for (let i = 0; i < serverInfo.length; i++) {
          const current = serverInfo[i];
          const marker = Leaflet.marker([current.coordinates_lat, current.coordinates_lng], { title: current.name });
          marker.bindPopup(current.name);
          marker.on('click', () => this.ngZone.run(() => this.goToDetail(current)));
          this.layers.push(marker);
          this.finished_loading = true;
        }
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  /**
   * Navigating to the details page of the wanted location
   * Current location is set, URL is modified
   */
  public goToDetail(location: LocationModel): void {
    this.router.navigate(['map', location.name.replace(/ /g, '_').replace(/&quot;/g, '\'')]);
  }
}