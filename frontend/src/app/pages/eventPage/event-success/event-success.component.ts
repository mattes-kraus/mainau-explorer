import { Component, OnInit } from '@angular/core';
import {Router } from '@angular/router';
import { EventService } from 'src/app/services/event.service';

@Component({
  templateUrl: './event-success.component.html',
  styleUrls: ['./event-success.component.css']
})
export class EventSuccessComponent implements OnInit {

  constructor( private eventService: EventService, private router: Router) {
  }

  ngOnInit(): void {
  }

}
