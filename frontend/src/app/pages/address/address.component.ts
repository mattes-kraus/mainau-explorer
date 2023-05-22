import { Component, OnInit } from '@angular/core';
import { SampleService } from 'src/app/services/sample.service';
import { Router } from '@angular/router';

@Component({
  templateUrl: './address.component.html',
  styleUrls: ['./address.component.css']
})

export class AddressComponent implements OnInit {

    public street = '';
    public houseNr = '';
    public postalNr = '';
    public city = '';
    public country = '';

  constructor(public sampleService: SampleService, private router: Router) { }

  ngOnInit(): void {
    console.log('AddressPage initialized');
  }

  save(): void {
    //
  }

}
