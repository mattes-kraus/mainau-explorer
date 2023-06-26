import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DetailsService, EventError } from 'src/app/services/details.service';

@Component({
  templateUrl: './event-success.component.html',
  styleUrls: ['./event-success.component.css']
})

export class EventSuccessComponent implements OnInit {
  public event = EventError;
  public finished_loading = false;

  constructor(private route: ActivatedRoute, private detailsService: DetailsService) { }

  public ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
    });
    this.detailsService.getEventInfo(this.event.id).subscribe({
      next: (serverInfo) => {
        this.event = JSON.parse(JSON.stringify(serverInfo));
        this.finished_loading = true;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
}