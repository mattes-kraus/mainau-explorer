import { Component, OnInit } from '@angular/core';
import { SampleService } from 'src/app/services/sample.service';
import { Router } from '@angular/router';
import { UpdateService } from 'src/app/services/update.service';
import { ProfileService, ProfileInfo } from 'src/app/services/profile.service';


@Component({
  templateUrl: './address.component.html',
  styleUrls: ['./address.component.css']
})

export class AddressComponent implements OnInit {

    public info?: ProfileInfo;
    public street = '';
    public houseNr = '';
    public postalNr = '';
    public city = '';
    public error_status = [false, false, false, false];
    public allFilled = false;

  constructor(public sampleService: SampleService, private router: Router, public updateService: UpdateService, private profileService: ProfileService) { }

  ngOnInit(): void {
    console.log('AddressPage initialized');

    this.profileService.getProfileInfo().subscribe({

      // next: Der Wert kam erfolgreich an!
      next: (serverInfo) => {
        //this.info = serverInfo;
        this.info = {
          email: JSON.parse(JSON.stringify(serverInfo)).email,
          password: JSON.parse(JSON.stringify(serverInfo)).password,
          first_name: JSON.parse(JSON.stringify(serverInfo)).first_name,
          last_name: JSON.parse(JSON.stringify(serverInfo)).last_name,
          street: JSON.parse(JSON.stringify(serverInfo)).street,
          house_number: JSON.parse(JSON.stringify(serverInfo)).house_number,
          city: JSON.parse(JSON.stringify(serverInfo)).city,
          postal_number: JSON.parse(JSON.stringify(serverInfo)).postal_number
        };
        this.street = this.info.street;
        this.houseNr = this.info.house_number;
        this.postalNr = this.info.postal_number.toString();
        this.city = this.info.city;


      },
      error: (err) => {
        console.error(err);

        this.info
          = {
          email: 'error',
          password: 'error',
          first_name: 'error',
          last_name: 'error',
          street: 'error',
          house_number: 'error',
          city: 'error',
          postal_number: 0
        };

      }
    });

  }

  save(): void {

    if (this.street !== '' && this.houseNr !== '' && this.postalNr !== '' && this.city !== '') {
      this.allFilled = true;
    } else {
      this.allFilled = false;
    }

    if (!isNaN(Number(this.postalNr)) && this.postalNr.length === 5 && this.allFilled) { // if user input of postalNr is a number and nothing is empty

      this.error_status = [false, false, false, false];

      this.updateService.updateStreet(this.street).subscribe({
        next:(value) => {
          console.log(value);
        }
      });
  
      this.updateService.updateHouseNr(this.houseNr).subscribe({
        next:(value) => {
          console.log(value);
        }
      });

      this.updateService.updatePostalNr(parseInt(this.postalNr)).subscribe({
        next:(value) => {
          console.log(value);
        }
      });

      this.updateService.updateCity(this.city).subscribe({
        next:(value) => {
          console.log(value);
        }
      });

      this.router.navigate(['/profile']);

    } else {

      this.error_status = [false, false, false, false];

      if (this.street === '') {
        this.error_status[0] = true;
      }
      if (this.houseNr === '') {
        this.error_status[1] = true;
      }
      if (this.postalNr === '' || isNaN(Number(this.postalNr))) {
        this.error_status[2] = true;
      }
      if (this.postalNr.length !== 5) {
        this.error_status[2] = true;
      }
      if (this.city === '') {
        this.error_status[3] = true;
      }

    }
  }

  cancel(): void {
    this.router.navigate(['/profile']);
  }

}
