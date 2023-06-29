import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DetailsService, EventError, LocationError } from 'src/app/services/details.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.css']
})

export class DetailsComponent implements OnInit {
  private numberRegex = /^[0-9]+$/;
  public is_event = false;
  public event = EventError;
  public location = LocationError;
  public finished_loading = false;

  constructor(private route: ActivatedRoute, public detailsService: DetailsService, private sanitizer: DomSanitizer) { }

  /**
   * Here we use the parameter we recieve to determine if it is an event or location
   * If it is an event (id) we use it to access the whole event object and the
   * corresponding location
   * Then we use the location name to get the location
   * Then we add a marker for that location to the small map
   */
  public async ngOnInit(): Promise<void> {
    this.route.url.subscribe(urlSegments => {
      this.is_event = this.numberRegex.test(urlSegments[urlSegments.length - 1].path);
    });

    if (this.is_event) {
      this.route.params.subscribe(params => {
        this.event = JSON.parse(JSON.stringify(params));
      });
      this.event = await firstValueFrom(this.detailsService.getEventInfo(this.event.id));
    }

    this.is_event ? this.location.name = this.event.location :
      this.route.params.subscribe(params => {
        const loc = JSON.parse(JSON.stringify(params));
        this.location.name = loc.name.replace(/_/g, ' ').replace(/'/g, '&quot;');
      });

    this.location = await firstValueFrom(this.detailsService.getLocationInfo(this.location.name));
    this.finished_loading = true;
  }

  /**
* This is used to have the locations html appear on the page without problems
*/
  public safeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }
}