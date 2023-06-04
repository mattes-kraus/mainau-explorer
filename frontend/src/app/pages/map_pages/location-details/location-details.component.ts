import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { LocationsModel } from 'src/app/models/locations';
import { LocationService } from 'src/app/services/location.service';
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
  isCenterSet = false;

  constructor(private route: ActivatedRoute, private locationService: LocationService, private sanitizer: DomSanitizer) {
    const errorJson = '{ "title": "error", "description_html":"<p> Something went wrong, couldn\'t find Detail Page" }';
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
   * Here we convert the parameter we recieve (modified name) back to original
   * With that we can access the whole location object
   * Then we add a marker for that location to the small map
   */
  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const loc = JSON.parse(JSON.stringify(params));
      this.location.name = loc.name.replace(/_/g, ' ').replace(/'/g, '&quot;');
    });
    console.log(this.location.name);
    this.locationService.getLocationInfo(this.location.name).subscribe({
      next: (serverInfo) => {
        this.location = JSON.parse(JSON.stringify(serverInfo));
        const marker = Leaflet.marker([this.location.coordinates_lat, this.location.coordinates_lng], { title: this.location.name });
        marker.bindPopup(this.location.name);
        this.layers.push(marker);
        this.options.center = new Leaflet.LatLng(this.location.coordinates_lat, this.location.coordinates_lng);
        // guarantees that everything is ready when loading picture and map
        this.isCenterSet = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
}
