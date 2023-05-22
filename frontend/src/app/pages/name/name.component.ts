import { Component, OnInit } from '@angular/core';
import { SampleService } from 'src/app/services/sample.service';
import { Router } from '@angular/router';

@Component({
  templateUrl: './name.component.html',
  styleUrls: ['./name.component.css']
})

export class NameComponent implements OnInit {

  public firstName = '';
  public lastName = '';

  constructor(public sampleService: SampleService, private router: Router) { }

  ngOnInit(): void {
    console.log('NamePage initialized');
  }

  save(): void {
    //
  }

}
