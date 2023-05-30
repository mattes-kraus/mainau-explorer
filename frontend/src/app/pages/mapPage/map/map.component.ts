import { Component, OnInit, NgZone } from '@angular/core';
import { LocationsModel } from 'src/app/models/locations';

/**
 * Typescript erlaub es uns, auch einen ganzen Namespace zu importieren statt einzelne Komponenten.
 * Die "Komponenten" (Klassen, Methoden, ...) des Namespace können dann via "Leaflet.Komponente"
 * aufgerufen werden, z.B. "Leaflet.LeafletMouseEvent" (siehe unten)
 */
import * as Leaflet from 'leaflet';
import { Router } from '@angular/router';
import { LocationsService } from 'src/app/services/locations.service';


@Component({
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css']
})
export class MapComponent implements OnInit {
  public locations: LocationsModel[] = [];
  public layers: Leaflet.Marker[] = [];
  /**
   * Bitte Dokumentation durchlesen: https://github.com/bluehalo/ngx-leaflet
   */
  options: Leaflet.MapOptions = {
    layers: [new Leaflet.TileLayer('http://konstrates.uni-konstanz.de:8080/tile/{z}/{x}/{y}.png'),],
    zoom: 16,
    center: new Leaflet.LatLng(47.70475111537479, 9.195249855100897),
    attributionControl: false
  };

  constructor(private router: Router, private locationsService: LocationsService, private ngZone: NgZone) {
    const errLocation: LocationsModel = {
      id: -1, name: 'error', coordinates_lat: -1,
      coordinates_lng: -1, picture: 'error', description: 'error', description_html: '<b> error </b>'
    };
    this.locations.push(errLocation);
  }

  /**
   * Diese Methode wird im "map.component.html" Code bei Leaflet registriert
   * und aufgerufen, sobald der Benutzer auf die Karte klickt
   */
  onMapClick(e: Leaflet.LeafletMouseEvent): void {
    console.log(`${e.latlng.lat}, ${e.latlng.lng}`);
    console.log(e);
  }

  ngOnInit(): void {
    console.log('Map initialized');
    this.locationsService.retrieveLocations().subscribe({
      // next: Der Wert kam erfolgreich an!
      next: (serverInfo) => {
        this.locations = serverInfo;
        console.log(this.locations);
        for (let i = 0; i < this.locations.length; i++) {
          const current = this.locations[i];
          const marker = Leaflet.marker([current.coordinates_lat, current.coordinates_lng], { title: current.name });
          marker.bindPopup(current.name);
          marker.on('click', () => this.ngZone.run(() => this.goToDetail(current)));
          this.layers.push(marker);
        }
      },
      error: (err) => {
        console.error(err);

      }
    });
  }

  public goToDetail(location: LocationsModel): void {
    this.router.navigate(['map/location-details', location]);
  }
}