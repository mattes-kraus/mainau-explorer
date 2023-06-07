import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { LocationError, LocationModel } from 'src/app/models/location';
import { LocationService } from 'src/app/services/location.service';

@Component({
  templateUrl: './location-details.component.html',
  styleUrls: ['./location-details.component.css']
})
export class LocationDetailsComponent implements OnInit {
  location: LocationModel;
  isLoaded = false;

  constructor(private route: ActivatedRoute, private locationService: LocationService, private sanitizer: DomSanitizer) {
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
        // guarantees that everything is ready when loading picture and map
        this.isLoaded = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
}