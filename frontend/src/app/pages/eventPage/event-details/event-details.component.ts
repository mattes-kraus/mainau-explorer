import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventModel } from 'src/app/models/event';
import * as Leaflet from 'leaflet';

@Component({
  templateUrl: './event-details.component.html',
  styleUrls: ['./event-details.component.css']
})
export class EventDetailsComponent implements OnInit {
  event: EventModel;
  layers: Leaflet.Marker[] = [];
  options: Leaflet.MapOptions = {
    layers: [new Leaflet.TileLayer('http://konstrates.uni-konstanz.de:8080/tile/{z}/{x}/{y}.png'),],
    zoom: 40,
    attributionControl: false,
    zoomControl: false
  };

  constructor(private route: ActivatedRoute) {
    const errorJson = '{ "title": "error", "description_html":"<p> Something went wrong, couldn\'t find Detail Page" }';
    this.event = JSON.parse(errorJson);
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.event = JSON.parse(JSON.stringify(params));
      console.log(this.event.location);
    });
  }

}
